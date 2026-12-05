import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { requireAdminApi } from '@/lib/admin-auth';
import { User } from '@/models/User';
import {
  adminProfileUpdateSchema,
  adminPasswordChangeSchema,
} from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request, { includeHistory: true });
  if (!authResult.ok) return authResult.response;

  const u = authResult.admin;
  return NextResponse.json({
    profile: {
      id: String(u._id),
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      avatar: u.avatar || '/images/agent-elena.jpg',
      role: u.role,
      lastLoginAt: u.lastLoginAt,
      loginHistory: [...(u.loginHistory || [])].reverse(),
    },
  });
}

export async function PATCH(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const raw = await request.json();

    if (raw?.mode === 'password') {
      const parsed = adminPasswordChangeSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || 'Invalid password input' },
          { status: 400 }
        );
      }

      const adminWithHash = await User.findById(authResult.admin._id).select(
        '+passwordHash'
      );
      if (!adminWithHash) {
        return NextResponse.json({ error: 'Admin account not found' }, { status: 404 });
      }

      const valid = await bcrypt.compare(
        parsed.data.currentPassword,
        adminWithHash.passwordHash
      );
      if (!valid) {
        return NextResponse.json(
          { error: 'Current password is incorrect.' },
          { status: 400 }
        );
      }

      const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
      await User.updateOne(
        { _id: authResult.admin._id },
        { $set: { passwordHash: newHash } }
      );

      await logAdminActivity({
        actorId: authResult.admin._id,
        actorEmail: authResult.admin.email,
        actorName: authResult.admin.name,
        action: 'ADMIN_PASSWORD_CHANGED',
        entityType: 'AdminProfile',
        entityId: String(authResult.admin._id),
        summary: 'Admin password updated securely',
        ipAddress: authResult.ip,
      });

      return NextResponse.json({ ok: true });
    }

    const parsed = adminProfileUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const conflict = await User.exists({
      email: parsed.data.email.toLowerCase(),
      _id: { $ne: authResult.admin._id },
    });
    if (conflict) {
      return NextResponse.json(
        { error: 'That email is already associated with another user.' },
        { status: 409 }
      );
    }

    await User.updateOne(
      { _id: authResult.admin._id },
      {
        $set: {
          name: parsed.data.name,
          email: parsed.data.email.toLowerCase(),
          phone: parsed.data.phone,
          avatar: parsed.data.avatar || authResult.admin.avatar,
        },
      }
    );

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: parsed.data.email.toLowerCase(),
      actorName: parsed.data.name,
      action: 'ADMIN_PROFILE_UPDATED',
      entityType: 'AdminProfile',
      entityId: String(authResult.admin._id),
      summary: `Updated admin profile (${parsed.data.name})`,
      ipAddress: authResult.ip,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Admin profile PATCH error:', err);
    return NextResponse.json({ error: 'Unable to update profile' }, { status: 500 });
  }
}
