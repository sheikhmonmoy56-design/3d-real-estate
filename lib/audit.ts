import 'server-only';
import { ActivityLog } from '@/models/ActivityLog';
import type mongoose from 'mongoose';

export async function logAdminActivity(params: {
  actorId?: string | mongoose.Types.ObjectId;
  actorEmail: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  ipAddress?: string;
}): Promise<void> {
  try {
    await ActivityLog.create({
      actorId: params.actorId,
      actorEmail: params.actorEmail,
      actorName: params.actorName,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? '',
      summary: params.summary,
      ipAddress: params.ipAddress ?? 'local',
    });
  } catch (err) {
    console.error('Audit log write failed:', err);
  }
}
