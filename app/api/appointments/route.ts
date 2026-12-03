import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { Property } from '@/models/Property';
import { Appointment } from '@/models/Appointment';
import { publicAppointmentSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`public-appt:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = publicAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid booking data' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    await ensureSeedData();

    let resolvedTitle = parsed.data.propertyTitle;
    let resolvedId = undefined;
    let resolvedAgent = undefined;

    if (parsed.data.propertyId) {
      const prop = await Property.findById(parsed.data.propertyId).lean().catch(() => null);
      if (prop) {
        resolvedId = prop._id;
        resolvedTitle = prop.title;
        resolvedAgent = prop.agentId;
      }
    }

    const scheduledDate = new Date(parsed.data.scheduledDate);
    if (Number.isNaN(scheduledDate.getTime())) {
      return NextResponse.json(
        { error: 'Invalid viewing date' },
        { status: 400 }
      );
    }

    const appt = await Appointment.create({
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      customerPhone: parsed.data.customerPhone,
      propertyId: resolvedId,
      propertyTitle: resolvedTitle,
      agentId: resolvedAgent,
      scheduledDate,
      timeSlot: parsed.data.timeSlot,
      status: 'Pending',
    });

    return NextResponse.json(
      { ok: true, id: String(appt._id) },
      { status: 201 }
    );
  } catch (err) {
    console.error('Public appointment POST error:', err);
    return NextResponse.json(
      { error: 'Unable to register viewing request.' },
      { status: 500 }
    );
  }
}
