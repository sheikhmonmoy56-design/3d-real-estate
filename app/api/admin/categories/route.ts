import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { Category } from '@/models/Category';
import { Property } from '@/models/Property';
import { categorySchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const [categories, props] = await Promise.all([
    Category.find().sort({ displayOrder: 1, name: 1 }).lean(),
    Property.find().select('categoryId').lean(),
  ]);

  const countMap = new Map<string, number>();
  for (const p of props) {
    if (p.categoryId) {
      const k = String(p.categoryId);
      countMap.set(k, (countMap.get(k) || 0) + 1);
    }
  }

  return NextResponse.json({
    categories: categories.map((c) => ({
      id: String(c._id),
      name: c.name,
      slug: c.slug,
      description: c.description,
      image: c.image,
      isActive: c.isActive,
      displayOrder: c.displayOrder,
      propertyCount: countMap.get(String(c._id)) || 0,
      createdAt: c.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const raw = await request.json();
    const parsed = categorySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid category data' },
        { status: 400 }
      );
    }

    const exists = await Category.exists({ slug: parsed.data.slug });
    if (exists) {
      return NextResponse.json(
        { error: `Category slug "${parsed.data.slug}" already exists.` },
        { status: 409 }
      );
    }

    const created = await Category.create(parsed.data);

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'CATEGORY_CREATED',
      entityType: 'Category',
      entityId: String(created._id),
      summary: `Created category "${created.name}"`,
      ipAddress: authResult.ip,
    });

    return NextResponse.json({ id: String(created._id) }, { status: 201 });
  } catch (err) {
    console.error('Category POST error:', err);
    return NextResponse.json({ error: 'Unable to create category' }, { status: 500 });
  }
}
