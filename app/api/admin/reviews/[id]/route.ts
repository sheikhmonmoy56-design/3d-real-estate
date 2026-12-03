import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { Review } from '@/models/Review';
import { reviewUpdateSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid review ID' }, { status: 400 });
  }

  try {
    const raw = await request.json();
    const parsed = reviewUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid review update payload' }, { status: 400 });
    }

    const update: Record<string, unknown> = {};
    if (parsed.data.status !== undefined) {
      update.status = parsed.data.status;
      if (parsed.data.status !== 'approved') {
        update.featured = false; // Never feature unapproved reviews
      }
    }
    if (parsed.data.featured !== undefined) {
      update.featured = parsed.data.featured;
    }

    const existing = await Review.findById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    const targetStatus =
      (update.status as string | undefined) || existing.status;
    if (update.featured === true && targetStatus !== 'approved') {
      return NextResponse.json(
        { error: 'Approve the review before featuring it publicly.' },
        { status: 400 }
      );
    }

    await Review.updateOne({ _id: id }, { $set: update });

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'REVIEW_MODERATED',
      entityType: 'Review',
      entityId: id,
      summary: `Moderated review by ${existing.authorName} (status: ${targetStatus})`,
      ipAddress: authResult.ip,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Review PATCH error:', err);
    return NextResponse.json({ error: 'Unable to update review' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid review ID' }, { status: 400 });
  }

  const deleted = await Review.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Review not found' }, { status: 404 });
  }

  await logAdminActivity({
    actorId: authResult.admin._id,
    actorEmail: authResult.admin.email,
    actorName: authResult.admin.name,
    action: 'REVIEW_DELETED',
    entityType: 'Review',
    entityId: id,
    summary: `Deleted review by ${deleted.authorName}`,
    ipAddress: authResult.ip,
  });

  return NextResponse.json({ ok: true });
}
