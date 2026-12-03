import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { Property } from '@/models/Property';
import { Agent } from '@/models/Agent';

export async function GET() {
  await connection();
  try {
    await connectToDatabase();
    await ensureSeedData();

    const [properties, agents] = await Promise.all([
      Property.find({ status: 'active' })
        .sort({ featured: -1, createdAt: -1 })
        .lean(),
      Agent.find({ status: 'active' }).lean(),
    ]);

    const agentMap = new Map(agents.map((a) => [String(a._id), a]));

    const items = properties.map((p) => {
      const ag = p.agentId ? agentMap.get(String(p.agentId)) : undefined;
      return {
        id: String(p._id),
        title: p.title,
        slug: p.slug,
        subtitle: p.subtitle,
        description: p.description,
        location: p.location?.city || '',
        neighborhood: p.location?.neighborhood || p.location?.city || '',
        propertyType: p.propertyType,
        mode: p.listingType,
        price: p.price,
        priceDisplay: p.priceDisplay,
        beds: p.bedrooms,
        baths: p.bathrooms,
        areaSqFt: p.areaSqFt,
        yearBuilt: p.yearBuilt,
        architect: p.architectName || 'Atelier Valois & Partners',
        images: p.images?.length ? p.images : [p.featuredImage || '/images/villa-azure.jpg'],
        features: p.amenities || [],
        featured: Boolean(p.featured),
        agent: {
          name: ag?.name || 'Elena Vance',
          role: ag?.title || 'Managing Partner · Architectural Estates',
          phone: ag?.phone || '+1 (310) 555-0194',
          image: ag?.photo || '/images/agent-elena.jpg',
        },
      };
    });

    return NextResponse.json({ properties: items });
  } catch (err) {
    console.error('Public properties GET error:', err);
    return NextResponse.json(
      { error: 'Unable to fetch properties' },
      { status: 500 }
    );
  }
}
