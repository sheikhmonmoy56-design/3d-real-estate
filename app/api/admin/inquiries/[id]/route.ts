import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { Inquiry } from '@/models/Inquiry';
import { inquiryUpdateSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid inquiry ID' }, { status: 400 });
  }

  try {
    const raw = await request.json();
    const parsed = inquiryUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const updated = await Inquiry.findByIdAndUpdate(
      id,
      {
        $set: {
          status: parsed.data.status,
          internalNotes: parsed.data.internalNotes,
        },
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'INQUIRY_UPDATED',
      entityType: 'Inquiry',
      entityId: id,
      summary: `Marked inquiry from ${updated.customerName} as ${updated.status}`,
      ipAddress: authResult.ip,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Inquiry PATCH error:', err);
    return NextResponse.json({ error: 'Unable to update inquiry' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid inquiry ID' }, { status: 400 });
  }

  const deleted = await Inquiry.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
  }

  await logAdminActivity({
    actorId: authResult.admin._id,
    actorEmail: authResult.admin.email,
    actorName: authResult.admin.name,
    action: 'INQUIRY_DELETED',
    entityType: 'Inquiry',
    entityId: id,
    summary: `Deleted inquiry from ${deleted.customerName}`,
    ipAddress: authResult.ip,
  });

  return NextResponse.json({ ok: true });
}
