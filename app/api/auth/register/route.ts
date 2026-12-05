import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { User } from '@/models/User';
import { clientRegisterSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`public-register:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = clientRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration details' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    await connectToDatabase();
    await ensureSeedData();

    const existing = await User.exists({ email });
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    const created = await User.create({
      name: parsed.data.name,
      email,
      phone: parsed.data.phone,
      passwordHash,
      role: 'customer',
      status: 'active',
    });

    return NextResponse.json(
      {
        ok: true,
        user: {
          id: String(created._id),
          name: created.name,
          email: created.email,
          role: created.role,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Client registration error:', err);
    return NextResponse.json(
      { error: 'Unable to create account right now.' },
      { status: 500 }
    );
  }
}
