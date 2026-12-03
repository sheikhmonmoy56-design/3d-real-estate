import { Suspense } from 'react';
import { connection } from 'next/server';
import { requireAdminPage } from '@/lib/admin-auth';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminSkeleton } from '@/components/admin/AdminPrimitives';

async function ProtectedAdminGate({ children }: { children: React.ReactNode }) {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell
      admin={{
        name: admin.name,
        email: admin.email,
        avatar: admin.avatar || '/images/agent-elena.jpg',
      }}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f5f7fb] p-6 sm:p-10">
          <div className="mx-auto max-w-7xl">
            <AdminSkeleton rows={6} />
          </div>
        </div>
      }
    >
      <ProtectedAdminGate>{children}</ProtectedAdminGate>
    </Suspense>
  );
}
