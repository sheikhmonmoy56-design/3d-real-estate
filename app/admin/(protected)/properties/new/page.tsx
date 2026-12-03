import { connection } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { Category } from '@/models/Category';
import { Agent } from '@/models/Agent';
import { PropertyFormClient } from '@/components/admin/PropertyFormClient';

export default async function AddPropertyPage() {
  await connection();
  await connectToDatabase();
  await ensureSeedData();

  const [categories, agents] = await Promise.all([
    Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
    Agent.find({ status: 'active' }).sort({ name: 1 }).lean(),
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
