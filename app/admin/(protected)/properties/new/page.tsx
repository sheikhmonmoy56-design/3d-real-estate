import { Suspense } from 'react';
import { connection } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { Category } from '@/models/Category';
import { Agent } from '@/models/Agent';
import { PropertyFormClient } from '@/components/admin/PropertyFormClient';
import { AdminSkeleton } from '@/components/admin/AdminPrimitives';

async function AddPropertyContent() {
  await connection();
  await connectToDatabase();

  const [categories, agents] = await Promise.all([
    Category.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .select('_id name')
      .lean(),
    Agent.find({ status: 'active' })
      .sort({ name: 1 })
      .select('_id name title')
      .lean(),
    ensureSeedData(),
  ]);

  return (
    <PropertyFormClient
      mode="create"
      categories={categories.map((c) => ({ id: String(c._id), name: c.name }))}
      agents={agents.map((a) => ({
        id: String(a._id),
        name: a.name,
        title: a.title,
      }))}
    />
  );
}

export default function AddPropertyPage() {
  return (
    <Suspense fallback={<AdminSkeleton rows={6} />}>
      <AddPropertyContent />
    </Suspense>
  );
}
