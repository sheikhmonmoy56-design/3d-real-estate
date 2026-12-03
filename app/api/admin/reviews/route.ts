import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { Review } from '@/models/Review';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const status = (searchParams.get('status') || '').trim();

  const filter: Record<string, unknown> = {};
  if (status && status !== 'all') filter.status = status;

  const docs = await Review.find(filter).sort({ createdAt: -1 }).lean();

  return NextResponse.json({
    reviews: docs.map((r) => ({
      id: String(r._id),
      authorName: r.authorName,
      authorEmail: r.authorEmail,
      authorLocation: r.authorLocation,
      propertyTitle: r.propertyTitle,
      rating: r.rating,
      comment: r.comment,
      status: r.status,
      featured: Boolean(r.featured),
      createdAt: r.createdAt,
    })),
  });
}
