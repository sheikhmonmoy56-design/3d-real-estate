import 'server-only';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { User, type IUser } from '@/models/User';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function requireAdminPage(): Promise<IUser> {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== 'admin') {
    redirect('/admin/login');
  }

  await connectToDatabase();
  await ensureSeedData();

  const adminUser = await User.findById(session.user.id);
  if (!adminUser || adminUser.role !== 'admin' || adminUser.status !== 'active') {
    redirect('/admin/login?error=unauthorized');
  }

  return adminUser;
}

export async function requireAdminApi(
  request: Request
): Promise<
  | { ok: true; admin: IUser; ip: string }
  | { ok: false; response: NextResponse }
> {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`admin-api:${ip}`, 180, 60_000);
  if (!rl.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Too many requests. Please try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
      ),
    };
  }

  const session = await auth();
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Authentication required' }, { status: 401 }),
    };
  }

  if (session.user.role !== 'admin') {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Admin privileges required' }, { status: 403 }),
    };
  }

  await connectToDatabase();
  await ensureSeedData();

  const adminUser = await User.findById(session.user.id);
  if (!adminUser || adminUser.role !== 'admin' || adminUser.status !== 'active') {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Admin account inactive or unauthorized' }, { status: 403 }),
    };
  }

  return { ok: true, admin: adminUser, ip };
}
