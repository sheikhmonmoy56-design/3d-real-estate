import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { User } from '@/models/User';
import { logAdminActivity } from '@/lib/audit';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid customer ID' }, { status: 400 });
  }

  try {
    const body = (await request.json()) as { status?: 'active' | 'suspended' };
    if (body.status !== 'active' && body.status !== 'suspended') {
      return NextResponse.json({ error: 'Invalid customer status' }, { status: 400 });
    }

    const updated = await User.findOneAndUpdate(
      { _id: id, role: 'customer' },
      { $set: { status: body.status } },
      { new: true }
    ).select('-passwordHash -loginHistory');

    if (!updated) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'CUSTOMER_STATUS_UPDATED',
      entityType: 'Customer',
      entityId: id,
      summary: `Set customer "${updated.name}" status to ${body.status}`,
      ipAddress: authResult.ip,
    });

    return NextResponse.json({ ok: true, status: updated.status });
  } catch (err) {
    console.error('Customer PATCH error:', err);
    return NextResponse.json({ error: 'Unable to update customer status' }, { status: 500 });
  }
}
