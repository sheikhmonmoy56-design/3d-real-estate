import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Property } from '@/models/Property';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectToDatabase();
    const updated = await Property.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    )
      .select('views')
      .lean();

    if (!updated) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    return NextResponse.json({ views: updated.views });
  } catch {
    return NextResponse.json({ error: 'Invalid property ID' }, { status: 400 });
  }
}
