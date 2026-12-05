import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardOverviewClient } from '@/components/admin/DashboardOverviewClient';
import { AdminSkeleton } from '@/components/admin/AdminPrimitives';
import { getAdminOverviewData } from '@/lib/admin-overview';

async function AdminOverviewLoader() {
  await connection();
  const initialData = await getAdminOverviewData();
  return <DashboardOverviewClient initialData={initialData} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminSkeleton rows={5} />}>
      <AdminOverviewLoader />
    </Suspense>
  );
}
