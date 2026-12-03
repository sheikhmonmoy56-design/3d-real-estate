import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { Appointment } from '@/models/Appointment';
import { appointmentUpdateSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid appointment ID' }, { status: 400 });
  }

  try {
    const raw = await request.json();
    const parsed = appointmentUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const update: Record<string, unknown> = {
      status: parsed.data.status,
      internalNotes: parsed.data.internalNotes,
    };

    if (parsed.data.agentId && mongoose.isValidObjectId(parsed.data.agentId)) {
      update.agentId = new mongoose.Types.ObjectId(parsed.data.agentId);
    } else if (parsed.data.agentId === '') {
      update.agentId = undefined;
    }

    if (parsed.data.scheduledDate) {
      const dt = new Date(parsed.data.scheduledDate);
      if (!Number.isNaN(dt.getTime())) update.scheduledDate = dt;
    }
    if (parsed.data.timeSlot) {
      update.timeSlot = parsed.data.timeSlot;
    }

    const updated = await Appointment.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'APPOINTMENT_UPDATED',
      entityType: 'Appointment',
      entityId: id,
      summary: `Updated viewing for ${updated.customerName} (${updated.status})`,
      ipAddress: authResult.ip,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Appointment PATCH error:', err);
    return NextResponse.json({ error: 'Unable to update appointment' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid appointment ID' }, { status: 400 });
  }

  const deleted = await Appointment.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
  }

  await logAdminActivity({
    actorId: authResult.admin._id,
    actorEmail: authResult.admin.email,
    actorName: authResult.admin.name,
    action: 'APPOINTMENT_DELETED',
    entityType: 'Appointment',
    entityId: id,
    summary: `Removed appointment for ${deleted.customerName}`,
    ipAddress: authResult.ip,
  });

  return NextResponse.json({ ok: true });
}
