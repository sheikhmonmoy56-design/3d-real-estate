import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/admin-auth';
import { Property } from '@/models/Property';
import { propertyFormSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

function formatPriceDisplay(price: number, listingType: string): string {
  const formatted = `$${Math.round(price).toLocaleString('en-US')}`;
  return listingType === 'Buy' ? formatted : `${formatted}/mo`;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid property ID' }, { status: 400 });
  }

  const p = await Property.findById(id).lean();
  if (!p) {
    return NextResponse.json({ error: 'Property not found' }, { status: 404 });
  }

  return NextResponse.json({
    property: {
      id: String(p._id),
      title: p.title,
      slug: p.slug,
      subtitle: p.subtitle || '',
      description: p.description,
      propertyType: p.propertyType,
      categoryId: p.categoryId ? String(p.categoryId) : '',
      listingType: p.listingType,
      status: p.status,
      featured: Boolean(p.featured),
      price: p.price,
      priceDisplay: p.priceDisplay,
      city: p.location?.city || '',
      state: p.location?.state || '',
      country: p.location?.country || 'United States',
      neighborhood: p.location?.neighborhood || '',
      address: p.address,
      bedrooms: p.bedrooms,
      bathrooms: p.bathrooms,
      areaSqFt: p.areaSqFt,
      yearBuilt: p.yearBuilt,
      parking: p.parking,
      amenities: p.amenities || [],
      images: p.images || [],
      featuredImage: p.featuredImage || '',
      modelUrl: p.modelUrl || '',
      agentId: p.agentId ? String(p.agentId) : '',
      architectName: p.architectName || '',
      views: p.views || 0,
      metaTitle: p.seo?.metaTitle || '',
      metaDescription: p.seo?.metaDescription || '',
      keywords: (p.seo?.keywords || []).join(', '),
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid property ID' }, { status: 400 });
  }

  try {
    const raw = await request.json();

    // Support quick status/featured toggles as well as full property edit
    if (raw && typeof raw === 'object' && Object.keys(raw).length <= 2 && ('status' in raw || 'featured' in raw)) {
      const quickUpdate: Record<string, unknown> = {};
      if (
        typeof raw.status === 'string' &&
        ['draft', 'active', 'pending', 'sold', 'rented'].includes(raw.status)
      ) {
        quickUpdate.status = raw.status;
      }
      if (typeof raw.featured === 'boolean') {
        quickUpdate.featured = raw.featured;
      }
      const updated = await Property.findByIdAndUpdate(
        id,
        { $set: quickUpdate },
        { new: true }
      );
      if (!updated) {
        return NextResponse.json({ error: 'Property not found' }, { status: 404 });
      }
      await logAdminActivity({
        actorId: authResult.admin._id,
        actorEmail: authResult.admin.email,
        actorName: authResult.admin.name,
        action: 'PROPERTY_UPDATED',
        entityType: 'Property',
        entityId: id,
        summary: `Updated status/featured flags on "${updated.title}"`,
        ipAddress: authResult.ip,
      });
      revalidateTag('storefront', { expire: 0 });
      revalidatePath('/');
      return NextResponse.json({ ok: true });
    }

    const parsed = propertyFormSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const conflict = await Property.exists({ slug: d.slug, _id: { $ne: id } });
    if (conflict) {
      return NextResponse.json(
        { error: `Slug "${d.slug}" is already used by another listing.` },
        { status: 409 }
      );
    }

    const keywords = d.keywords
      ? d.keywords.split(',').map((k) => k.trim()).filter(Boolean)
      : [];
    const images = d.images.length
      ? d.images
      : [d.featuredImage || '/images/villa-azure.jpg'];
    const featuredImage = d.featuredImage || images[0] || '/images/villa-azure.jpg';

    const updated = await Property.findByIdAndUpdate(
      id,
      {
        $set: {
          title: d.title,
          slug: d.slug,
          subtitle: d.subtitle,
          description: d.description,
          propertyType: d.propertyType,
          categoryId:
            d.categoryId && mongoose.isValidObjectId(d.categoryId)
              ? new mongoose.Types.ObjectId(d.categoryId)
              : undefined,
          listingType: d.listingType,
          status: d.status,
          featured: d.featured,
          price: d.price,
          priceDisplay: d.priceDisplay?.trim() || formatPriceDisplay(d.price, d.listingType),
          location: {
            city: d.city,
            state: d.state,
            country: d.country,
            neighborhood: d.neighborhood || d.city,
          },
          address: d.address,
          bedrooms: d.bedrooms,
          bathrooms: d.bathrooms,
          areaSqFt: d.areaSqFt,
          yearBuilt: d.yearBuilt,
          parking: d.parking,
          amenities: d.amenities,
          images,
          featuredImage,
          modelUrl: d.modelUrl,
          agentId:
            d.agentId && mongoose.isValidObjectId(d.agentId)
              ? new mongoose.Types.ObjectId(d.agentId)
              : undefined,
          architectName: d.architectName,
          seo: {
            metaTitle: d.metaTitle || `${d.title} | ELITE ESTATES`,
            metaDescription: d.metaDescription || d.description.slice(0, 155),
            keywords,
          },
        },
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'PROPERTY_UPDATED',
      entityType: 'Property',
      entityId: id,
      summary: `Updated property "${updated.title}"`,
      ipAddress: authResult.ip,
    });

    revalidateTag('storefront', { expire: 0 });
    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Admin property PATCH error:', err);
    return NextResponse.json({ error: 'Unable to update property' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid property ID' }, { status: 400 });
  }

  const deleted = await Property.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Property not found' }, { status: 404 });
  }

  await logAdminActivity({
    actorId: authResult.admin._id,
    actorEmail: authResult.admin.email,
    actorName: authResult.admin.name,
    action: 'PROPERTY_DELETED',
    entityType: 'Property',
    entityId: id,
    summary: `Deleted property "${deleted.title}"`,
    ipAddress: authResult.ip,
  });

  revalidateTag('storefront', { expire: 0 });
  revalidatePath('/');
  return NextResponse.json({ ok: true });
}
