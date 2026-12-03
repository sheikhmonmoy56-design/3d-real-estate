import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { Inquiry } from '@/models/Inquiry';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const status = (searchParams.get('status') || '').trim();

  const filter: Record<string, unknown> = {};
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { customerName: regex },
      { customerEmail: regex },
      { propertyTitle: regex },
      { message: regex },
    ];
  }
  if (status && status !== 'all') filter.status = status;

  const docs = await Inquiry.find(filter).sort({ createdAt: -1 }).lean();

  return NextResponse.json({
    inquiries: docs.map((i) => ({
      id: String(i._id),
      customerName: i.customerName,
      customerEmail: i.customerEmail,
      customerPhone: i.customerPhone,
      propertyId: i.propertyId ? String(i.propertyId) : '',
      propertyTitle: i.propertyTitle,
      message: i.message,
      status: i.status,
      internalNotes: i.internalNotes || '',
      createdAt: i.createdAt,
      updatedAt: i.updatedAt,
    })),
  });
}
