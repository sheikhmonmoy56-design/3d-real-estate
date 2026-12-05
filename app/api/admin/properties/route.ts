import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { Property } from '@/models/Property';
import { Agent } from '@/models/Agent';
import { Category } from '@/models/Category';
import { propertyFormSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

function formatPriceDisplay(price: number, listingType: string): string {
  const formatted = `$${Math.round(price).toLocaleString('en-US')}`;
  return listingType === 'Buy' ? formatted : `${formatted}/mo`;
}

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const status = (searchParams.get('status') || '').trim();
  const listingType = (searchParams.get('listingType') || '').trim();
  const propertyType = (searchParams.get('propertyType') || '').trim();
  const sortParam = (searchParams.get('sort') || 'newest').trim();
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 10)));

  const filter: Record<string, unknown> = {};
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: regex },
      { slug: regex },
      { address: regex },
      { 'location.city': regex },
      { propertyType: regex },
    ];
  }
  if (status && status !== 'all') filter.status = status;
  if (listingType && listingType !== 'all') filter.listingType = listingType;
  if (propertyType && propertyType !== 'all') filter.propertyType = propertyType;

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    'price-desc': { price: -1 },
    'price-asc': { price: 1 },
    'views-desc': { views: -1 },
    'title-asc': { title: 1 },
  };
  const sort = sortMap[sortParam] || sortMap.newest;

  const [total, docs, agents, categories] = await Promise.all([
    Property.countDocuments(filter),
    Property.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Agent.find().select('name email photo').lean(),
    Category.find().select('name slug').lean(),
  ]);

  const agentMap = new Map(agents.map((a) => [String(a._id), a]));
  const catMap = new Map(categories.map((c) => [String(c._id), c]));

  return NextResponse.json({
    properties: docs.map((p) => {
      const ag = p.agentId ? agentMap.get(String(p.agentId)) : undefined;
      const cat = p.categoryId ? catMap.get(String(p.categoryId)) : undefined;
      return {
        id: String(p._id),
        title: p.title,
        slug: p.slug,
        subtitle: p.subtitle,
        propertyType: p.propertyType,
        categoryName: cat?.name || p.propertyType,
        listingType: p.listingType,
        status: p.status,
        featured: Boolean(p.featured),
        price: p.price,
        priceDisplay: p.priceDisplay,
        city: p.location?.city || '',
        neighborhood: p.location?.neighborhood || '',
        address: p.address,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        areaSqFt: p.areaSqFt,
        yearBuilt: p.yearBuilt,
        parking: p.parking,
        featuredImage: p.featuredImage || p.images?.[0] || '/images/villa-azure.jpg',
        images: p.images || [],
        modelUrl: p.modelUrl || '',
        views: p.views || 0,
        agentId: p.agentId ? String(p.agentId) : '',
        agentName: ag?.name || 'Unassigned',
        createdAt: p.createdAt,
      };
    }),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function POST(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const raw = await request.json();
    const parsed = propertyFormSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const duplicate = await Property.exists({ slug: d.slug });
    if (duplicate) {
      return NextResponse.json(
        { error: `A property with slug "${d.slug}" already exists.` },
        { status: 409 }
      );
    }

    const keywords = d.keywords
      ? d.keywords.split(',').map((k) => k.trim()).filter(Boolean)
      : [];

    const images = d.images.length
      ? d.images
      : [d.featuredImage || '/images/villa-azure.jpg'];
    const featuredImage = d.featuredImage || images[0] || '/images/villa-azure.jpg';

    const created = await Property.create({
      title: d.title,
      slug: d.slug,
      subtitle: d.subtitle,
      description: d.description,
      propertyType: d.propertyType,
      categoryId:
        d.categoryId && mongoose.isValidObjectId(d.categoryId)
          ? new mongoose.Types.ObjectId(d.categoryId)
          : undefined,
      listingType: d.listingType,
      status: d.status,
      featured: d.featured,
      price: d.price,
      priceDisplay: d.priceDisplay?.trim() || formatPriceDisplay(d.price, d.listingType),
      location: {
        city: d.city,
        state: d.state,
        country: d.country,
        neighborhood: d.neighborhood || d.city,
      },
      address: d.address,
      bedrooms: d.bedrooms,
      bathrooms: d.bathrooms,
      areaSqFt: d.areaSqFt,
      yearBuilt: d.yearBuilt,
      parking: d.parking,
      amenities: d.amenities,
      images,
      featuredImage,
      modelUrl: d.modelUrl,
      agentId:
        d.agentId && mongoose.isValidObjectId(d.agentId)
          ? new mongoose.Types.ObjectId(d.agentId)
          : undefined,
      architectName: d.architectName,
      seo: {
        metaTitle: d.metaTitle || `${d.title} | ELITE ESTATES`,
        metaDescription: d.metaDescription || d.description.slice(0, 155),
        keywords,
      },
    });

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'PROPERTY_CREATED',
      entityType: 'Property',
      entityId: String(created._id),
      summary: `Created property "${created.title}" (${created.status})`,
      ipAddress: authResult.ip,
    });

    revalidateTag('storefront', { expire: 0 });
    revalidatePath('/');
    return NextResponse.json({ id: String(created._id), slug: created.slug }, { status: 201 });
  } catch (err) {
    console.error('Admin property POST error:', err);
    return NextResponse.json({ error: 'Unable to create property.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const body = (await request.json()) as {
      ids?: string[];
      action?: 'publish' | 'unpublish' | 'feature' | 'unfeature' | 'mark_sold' | 'mark_rented' | 'delete';
    };

    const ids = (body.ids || []).filter((id) => mongoose.isValidObjectId(id));
    if (ids.length === 0 || !body.action) {
      return NextResponse.json({ error: 'Select properties and a valid bulk action.' }, { status: 400 });
    }

    if (body.action === 'delete') {
      await Property.deleteMany({ _id: { $in: ids } });
    } else {
      const updateMap: Record<string, Record<string, unknown>> = {
        publish: { status: 'active' },
        unpublish: { status: 'draft' },
        feature: { featured: true },
        unfeature: { featured: false },
        mark_sold: { status: 'sold' },
        mark_rented: { status: 'rented' },
      };
      const update = updateMap[body.action];
      if (!update) {
        return NextResponse.json({ error: 'Unsupported bulk action' }, { status: 400 });
      }
      await Property.updateMany({ _id: { $in: ids } }, { $set: update });
    }

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: `BULK_${body.action.toUpperCase()}`,
      entityType: 'Property',
      entityId: ids.join(','),
      summary: `Applied bulk action "${body.action}" to ${ids.length} listing(s)`,
      ipAddress: authResult.ip,
    });

    revalidateTag('storefront', { expire: 0 });
    revalidatePath('/');
    return NextResponse.json({ ok: true, count: ids.length });
  } catch (err) {
    console.error('Admin property bulk PATCH error:', err);
    return NextResponse.json({ error: 'Bulk update failed.' }, { status: 500 });
  }
}
