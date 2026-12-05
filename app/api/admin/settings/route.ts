import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { WebsiteSettings } from '@/models/WebsiteSettings';
import { Property } from '@/models/Property';
import { websiteSettingsSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const [settings, properties] = await Promise.all([
    WebsiteSettings.findOne({ key: 'default' }).lean(),
    Property.find({ status: 'active' }).select('title priceDisplay featuredImage').lean(),
  ]);

  return NextResponse.json({
    settings: settings
      ? {
          websiteName: settings.websiteName,
          logoText: settings.logoText,
          logoUrl: settings.logoUrl || '',
          contactEmail: settings.contactEmail,
          phoneNumber: settings.phoneNumber,
          officeAddress: settings.officeAddress,
          instagram: settings.socialLinks?.instagram || '',
          linkedin: settings.socialLinks?.linkedin || '',
          twitter: settings.socialLinks?.twitter || '',
          youtube: settings.socialLinks?.youtube || '',
          heroBadge: settings.heroBadge,
          heroHeading: settings.heroHeading,
          heroHighlight: settings.heroHighlight,
          heroDescription: settings.heroDescription,
          featuredPropertyIds: (settings.featuredPropertyIds || []).map(String),
          footerContent: settings.footerContent,
          seoTitle: settings.seoDefaults?.title || '',
          seoDescription: settings.seoDefaults?.description || '',
        }
      : null,
    availableProperties: properties.map((p) => ({
      id: String(p._id),
      title: p.title,
      priceDisplay: p.priceDisplay,
      featuredImage: p.featuredImage,
    })),
  });
}

export async function PUT(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const raw = await request.json();
    const parsed = websiteSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const featuredIds = d.featuredPropertyIds
      .filter((id) => mongoose.isValidObjectId(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    await WebsiteSettings.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          websiteName: d.websiteName,
          logoText: d.logoText,
          logoUrl: d.logoUrl,
          contactEmail: d.contactEmail,
          phoneNumber: d.phoneNumber,
          officeAddress: d.officeAddress,
          socialLinks: {
            instagram: d.instagram,
            linkedin: d.linkedin,
            twitter: d.twitter,
            youtube: d.youtube,
          },
          heroBadge: d.heroBadge,
          heroHeading: d.heroHeading,
          heroHighlight: d.heroHighlight,
          heroDescription: d.heroDescription,
          featuredPropertyIds: featuredIds,
          footerContent: d.footerContent,
          seoDefaults: {
            title: d.seoTitle,
            description: d.seoDescription,
          },
        },
      },
      { upsert: true, new: true }
    );

    // Reflect featured selection on Property documents as well
    if (featuredIds.length > 0) {
      await Property.updateMany({}, { $set: { featured: false } });
      await Property.updateMany(
        { _id: { $in: featuredIds } },
        { $set: { featured: true } }
      );
    }

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'SETTINGS_UPDATED',
      entityType: 'WebsiteSettings',
      entityId: 'default',
      summary: 'Updated public ELITE ESTATES branding, hero copy, and SEO defaults',
      ipAddress: authResult.ip,
    });

    revalidateTag('storefront', { expire: 0 });
    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Website settings PUT error:', err);
    return NextResponse.json({ error: 'Unable to save website settings' }, { status: 500 });
  }
}
