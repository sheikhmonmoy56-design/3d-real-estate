import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { MediaAsset } from '@/models/MediaAsset';
import { Property } from '@/models/Property';
import { Category } from '@/models/Category';
import { Agent } from '@/models/Agent';
import { WebsiteSettings } from '@/models/WebsiteSettings';
import { removeMediaFile } from '@/lib/cloudinary';
import { logAdminActivity } from '@/lib/audit';

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid media ID' }, { status: 400 });
  }

  const asset = await MediaAsset.findById(id);
  if (!asset) {
    return NextResponse.json({ error: 'Media asset not found' }, { status: 404 });
  }

  // Prevent accidentally deleting media actively attached to listings, categories, or agents
  const [usedInProp, usedInCat, usedInAgent, usedInSettings] = await Promise.all([
    Property.exists({
      $or: [
        { featuredImage: asset.url },
        { images: asset.url },
        { modelUrl: asset.url },
      ],
    }),
    Category.exists({ image: asset.url }),
    Agent.exists({ photo: asset.url }),
    WebsiteSettings.exists({ logoUrl: asset.url }),
  ]);

  if (usedInProp || usedInCat || usedInAgent || usedInSettings) {
    return NextResponse.json(
      { error: 'This asset is currently used by an active listing, category, agent, or website setting. Remove references before deleting.' },
      { status: 409 }
    );
  }

  await removeMediaFile({
    url: asset.url,
    publicId: asset.publicId,
    storageProvider: asset.storageProvider,
  });

  await MediaAsset.deleteOne({ _id: id });

  await logAdminActivity({
    actorId: authResult.admin._id,
    actorEmail: authResult.admin.email,
    actorName: authResult.admin.name,
    action: 'MEDIA_DELETED',
    entityType: 'Media',
    entityId: id,
    summary: `Deleted unused media "${asset.filename}"`,
    ipAddress: authResult.ip,
  });

  return NextResponse.json({ ok: true });
}
