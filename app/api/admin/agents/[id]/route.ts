import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { Agent } from '@/models/Agent';
import { agentSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid agent ID' }, { status: 400 });
  }

  try {
    const raw = await request.json();
    const parsed = agentSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const conflict = await Agent.exists({
      email: d.email.toLowerCase(),
      _id: { $ne: id },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Another agent already uses "${d.email}".` },
        { status: 409 }
      );
    }

    const updated = await Agent.findByIdAndUpdate(
      id,
      {
        $set: {
          name: d.name,
          email: d.email.toLowerCase(),
          phone: d.phone,
          title: d.title,
          photo: d.photo || '/images/agent-elena.jpg',
          biography: d.biography,
          experienceYears: d.experienceYears,
          specialization: d.specialization,
          socialLinks: {
            linkedin: d.linkedin,
            instagram: d.instagram,
            twitter: d.twitter,
            website: d.website,
          },
          status: d.status,
        },
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'AGENT_UPDATED',
      entityType: 'Agent',
      entityId: id,
      summary: `Updated agent profile "${updated.name}"`,
      ipAddress: authResult.ip,
    });

    revalidateTag('storefront', { expire: 0 });
    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Agent PATCH error:', err);
    return NextResponse.json({ error: 'Unable to update agent' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid agent ID' }, { status: 400 });
  }

  const deleted = await Agent.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
  }

  await logAdminActivity({
    actorId: authResult.admin._id,
    actorEmail: authResult.admin.email,
    actorName: authResult.admin.name,
    action: 'AGENT_DELETED',
    entityType: 'Agent',
    entityId: id,
    summary: `Removed agent "${deleted.name}"`,
    ipAddress: authResult.ip,
  });

  revalidateTag('storefront', { expire: 0 });
  revalidatePath('/');
  return NextResponse.json({ ok: true });
}
