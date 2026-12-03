import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { Property } from '@/models/Property';

export async function GET() {
  await connection();
  try {
    await connectToDatabase();
    await ensureSeedData();
    const count = await Property.countDocuments();
    return NextResponse.json({
      ok: true,
      database: 'connected',
      propertiesCount: count,
    });
  } catch (err) {
    console.error('Health check error:', err);
    return NextResponse.json(
      { ok: false, database: 'error' },
      { status: 500 }
    );
  }
}
