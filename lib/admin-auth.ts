import 'server-only';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import type mongoose from 'mongoose';
import { auth } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { User, type ILoginHistoryEntry } from '@/models/User';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export interface AdminActor {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  role: 'customer' | 'admin';
  status: 'active' | 'suspended';
  lastLoginAt?: Date;
  loginHistory?: ILoginHistoryEntry[];
}

export async function requireAdminPage(): Promise<AdminActor> {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== 'admin') {
    redirect('/login');
  }

  await connectToDatabase();
  const [adminUser] = await Promise.all([
    User.findById(session.user.id)
      .select('_id name email avatar role status')
      .lean<AdminActor | null>(),
    ensureSeedData(),
  ]);

  if (!adminUser || adminUser.role !== 'admin' || adminUser.status !== 'active') {
    redirect('/login?error=unauthorized');
  }

  return adminUser;
}

export async function requireAdminApi(
  request: Request,
  options?: { includeHistory?: boolean }
): Promise<
  | { ok: true; admin: AdminActor; ip: string }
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
  const projection = options?.includeHistory
    ? '_id name email avatar phone role status lastLoginAt loginHistory'
    : '_id name email avatar role status';

  const adminUser = await User.findById(session.user.id)
    .select(projection)
    .lean<AdminActor | null>();

  if (!adminUser || adminUser.role !== 'admin' || adminUser.status !== 'active') {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Admin account inactive or unauthorized' }, { status: 403 }),
    };
  }

  return { ok: true, admin: adminUser, ip };
}
