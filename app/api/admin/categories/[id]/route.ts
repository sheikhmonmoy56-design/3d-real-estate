import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { Category } from '@/models/Category';
import { categorySchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
  }

  try {
    const raw = await request.json();

    if (Object.keys(raw).length === 1 && typeof raw.isActive === 'boolean') {
      const updated = await Category.findByIdAndUpdate(
        id,
        { $set: { isActive: raw.isActive } },
        { new: true }
      );
      if (!updated) {
        return NextResponse.json({ error: 'Category not found' }, { status: 404 });
      }
      await logAdminActivity({
        actorId: authResult.admin._id,
        actorEmail: authResult.admin.email,
        actorName: authResult.admin.name,
        action: 'CATEGORY_UPDATED',
        entityType: 'Category',
        entityId: id,
        summary: `${updated.isActive ? 'Enabled' : 'Disabled'} category "${updated.name}"`,
        ipAddress: authResult.ip,
      });
      return NextResponse.json({ ok: true });
    }

    const parsed = categorySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const conflict = await Category.exists({ slug: parsed.data.slug, _id: { $ne: id } });
    if (conflict) {
      return NextResponse.json(
        { error: `Slug "${parsed.data.slug}" is already used.` },
        { status: 409 }
      );
    }

    const updated = await Category.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true }
    );
    if (!updated) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'CATEGORY_UPDATED',
      entityType: 'Category',
      entityId: id,
      summary: `Updated category "${updated.name}"`,
      ipAddress: authResult.ip,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Category PATCH error:', err);
    return NextResponse.json({ error: 'Unable to update category' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
  }

  const deleted = await Category.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Category not found' }, { status: 404 });
  }

  await logAdminActivity({
    actorId: authResult.admin._id,
    actorEmail: authResult.admin.email,
    actorName: authResult.admin.name,
    action: 'CATEGORY_DELETED',
    entityType: 'Category',
    entityId: id,
    summary: `Deleted category "${deleted.name}"`,
    ipAddress: authResult.ip,
  });

  return NextResponse.json({ ok: true });
}
