import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { getAdminOverviewData } from '@/lib/admin-overview';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const overview = await getAdminOverviewData();
  return NextResponse.json(overview);
}
