import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { Property } from '@/models/Property';
import { Inquiry } from '@/models/Inquiry';
import { publicInquirySchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`public-inquiry:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = publicInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid inquiry data' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    await ensureSeedData();

    let resolvedTitle = parsed.data.propertyTitle;
    let resolvedId = undefined;

    if (parsed.data.propertyId) {
      const prop = await Property.findById(parsed.data.propertyId).lean().catch(() => null);
      if (prop) {
        resolvedId = prop._id;
        resolvedTitle = prop.title;
      }
    }

    const inquiry = await Inquiry.create({
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      customerPhone: parsed.data.customerPhone,
      propertyId: resolvedId,
      propertyTitle: resolvedTitle,
      message: parsed.data.message,
      status: 'New',
    });

    return NextResponse.json(
      { ok: true, id: String(inquiry._id) },
      { status: 201 }
    );
  } catch (err) {
    console.error('Public inquiry POST error:', err);
    return NextResponse.json(
      { error: 'Unable to submit inquiry right now.' },
      { status: 500 }
    );
  }
}
