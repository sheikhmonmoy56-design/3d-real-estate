import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { MediaAsset } from '@/models/MediaAsset';
import { Property } from '@/models/Property';
import { Category } from '@/models/Category';
import { Agent } from '@/models/Agent';
import { WebsiteSettings } from '@/models/WebsiteSettings';
import { storeMediaFile } from '@/lib/cloudinary';
import { logAdminActivity } from '@/lib/audit';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const folder = (searchParams.get('folder') || '').trim();
  const mediaType = (searchParams.get('mediaType') || '').trim();

  const filter: Record<string, unknown> = {};
  if (q) {
    filter.filename = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
  if (folder && folder !== 'all') filter.folder = folder;
  if (mediaType && mediaType !== 'all') filter.mediaType = mediaType;

  const [assets, props, cats, agents, settings] = await Promise.all([
    MediaAsset.find(filter).sort({ createdAt: -1 }).lean(),
    Property.find().select('images featuredImage modelUrl').lean(),
    Category.find().select('image').lean(),
    Agent.find().select('photo').lean(),
    WebsiteSettings.findOne({ key: 'default' }).select('logoUrl').lean(),
  ]);

  const inUseUrls = new Set<string>();
  for (const p of props) {
    if (p.featuredImage) inUseUrls.add(p.featuredImage);
    if (p.modelUrl) inUseUrls.add(p.modelUrl);
    for (const img of p.images || []) inUseUrls.add(img);
  }
  for (const c of cats) {
    if (c.image) inUseUrls.add(c.image);
  }
  for (const a of agents) {
    if (a.photo) inUseUrls.add(a.photo);
  }
  if (settings?.logoUrl) inUseUrls.add(settings.logoUrl);

  return NextResponse.json({
    assets: assets.map((m) => ({
      id: String(m._id),
      filename: m.filename,
      url: m.url,
      storageProvider: m.storageProvider,
      mediaType: m.mediaType,
      folder: m.folder,
      mimeType: m.mimeType,
      sizeBytes: m.sizeBytes,
      inUse: inUseUrls.has(m.url),
      createdAt: m.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'properties');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please provide a valid file.' },
        { status: 400 }
      );
    }

    const stored = await storeMediaFile({ file, folder });

    const asset = await MediaAsset.create({
      filename: stored.filename,
      url: stored.url,
      publicId: stored.publicId,
      storageProvider: stored.storageProvider,
      mediaType: stored.mediaType,
      folder: stored.folder,
      mimeType: stored.mimeType,
      sizeBytes: stored.sizeBytes,
      uploadedBy: authResult.admin._id,
    });

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'MEDIA_UPLOADED',
      entityType: 'Media',
      entityId: String(asset._id),
      summary: `Uploaded ${asset.mediaType} "${asset.filename}" (${asset.storageProvider})`,
      ipAddress: authResult.ip,
    });

    return NextResponse.json(
      {
        asset: {
          id: String(asset._id),
          filename: asset.filename,
          url: asset.url,
          storageProvider: asset.storageProvider,
          mediaType: asset.mediaType,
          folder: asset.folder,
          mimeType: asset.mimeType,
          sizeBytes: asset.sizeBytes,
          inUse: false,
          createdAt: asset.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Upload failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
