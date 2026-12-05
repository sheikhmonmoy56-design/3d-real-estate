import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { Property } from '@/models/Property';
import { Category } from '@/models/Category';
import { Agent } from '@/models/Agent';
import { PropertyFormClient } from '@/components/admin/PropertyFormClient';
import { AdminSkeleton } from '@/components/admin/AdminPrimitives';

async function EditPropertyContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    notFound();
  }

  await connectToDatabase();

  const [prop, categories, agents] = await Promise.all([
    Property.findById(id).lean(),
    Category.find().sort({ displayOrder: 1 }).select('_id name').lean(),
    Agent.find().sort({ name: 1 }).select('_id name title').lean(),
    ensureSeedData(),
  ]);

  if (!prop) {
    notFound();
  }

  return (
    <PropertyFormClient
      mode="edit"
      propertyId={String(prop._id)}
      categories={categories.map((c) => ({ id: String(c._id), name: c.name }))}
      agents={agents.map((a) => ({
        id: String(a._id),
        name: a.name,
        title: a.title,
      }))}
      initialValues={{
        title: prop.title,
        slug: prop.slug,
        subtitle: prop.subtitle || '',
        description: prop.description,
        propertyType: prop.propertyType,
        categoryId: prop.categoryId ? String(prop.categoryId) : '',
        listingType: prop.listingType,
        status: prop.status,
        featured: Boolean(prop.featured),
        price: prop.price,
        priceDisplay: prop.priceDisplay,
        city: prop.location?.city || '',
        state: prop.location?.state || '',
        country: prop.location?.country || 'United States',
        neighborhood: prop.location?.neighborhood || '',
        address: prop.address,
        bedrooms: prop.bedrooms,
        bathrooms: prop.bathrooms,
        areaSqFt: prop.areaSqFt,
        yearBuilt: prop.yearBuilt,
        parking: prop.parking,
        amenities: prop.amenities || [],
        images: prop.images || [],
        featuredImage: prop.featuredImage || '',
        modelUrl: prop.modelUrl || '',
        agentId: prop.agentId ? String(prop.agentId) : '',
        architectName: prop.architectName || '',
        metaTitle: prop.seo?.metaTitle || '',
        metaDescription: prop.seo?.metaDescription || '',
        keywords: (prop.seo?.keywords || []).join(', '),
      }}
    />
  );
}

export default function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminSkeleton rows={6} />}>
      <EditPropertyContent params={params} />
    </Suspense>
  );
}
