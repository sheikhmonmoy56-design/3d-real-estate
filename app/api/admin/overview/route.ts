import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { Property } from '@/models/Property';
import { User } from '@/models/User';
import { Inquiry } from '@/models/Inquiry';
import { Appointment } from '@/models/Appointment';
import { Agent } from '@/models/Agent';
import { ActivityLog } from '@/models/ActivityLog';
import { Category } from '@/models/Category';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const [
    totalProperties,
    activeListings,
    pendingListings,
    soldOrRentedListings,
    totalUsers,
    totalInquiries,
    scheduledVisits,
    totalAgents,
    recentActivities,
    recentInquiries,
    recentProperties,
    allProperties,
    allInquiries,
    categories,
  ] = await Promise.all([
    Property.countDocuments(),
    Property.countDocuments({ status: 'active' }),
    Property.countDocuments({ status: 'pending' }),
    Property.countDocuments({ status: { $in: ['sold', 'rented'] } }),
    User.countDocuments({ role: 'customer' }),
    Inquiry.countDocuments(),
    Appointment.countDocuments({
      status: { $in: ['Pending', 'Approved', 'Rescheduled'] },
    }),
    Agent.countDocuments(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    Inquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
    Property.find().sort({ createdAt: -1 }).limit(5).lean(),
    Property.find()
      .select('title propertyType listingType status views price categoryId createdAt')
      .lean(),
    Inquiry.find().select('status createdAt').lean(),
    Category.find().select('name').lean(),
  ]);

  // Property Category Chart (computed from MongoDB)
  const catMap = new Map(categories.map((c) => [String(c._id), c.name]));
  const categoryCounts = new Map<string, number>();
  for (const p of allProperties) {
    const label =
      (p.categoryId && catMap.get(String(p.categoryId))) || p.propertyType || 'Other';
    categoryCounts.set(label, (categoryCounts.get(label) || 0) + 1);
  }
  const categoryChart = Array.from(categoryCounts.entries()).map(([name, count]) => ({
    name,
    count,
  }));

  // Property Performance Chart (top properties by views)
  const performanceChart = [...allProperties]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 6)
    .map((p) => ({
      name: p.title.length > 20 ? `${p.title.slice(0, 18)}…` : p.title,
      views: p.views || 0,
      valueM: Number(((p.price || 0) / 1_000_000).toFixed(2)),
    }));

  // Monthly Inquiries & Listings Chart (computed from actual MongoDB timestamps across last 6 months)
  const now = new Date();
  const months: Array<{ key: string; label: string; inquiries: number; listings: number }> = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short' });
    months.push({ key, label, inquiries: 0, listings: 0 });
  }
  const monthIdxMap = new Map(months.map((m, idx) => [m.key, idx]));

  for (const inq of allInquiries) {
    const dt = new Date(inq.createdAt);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const idx = monthIdxMap.get(key);
    if (idx !== undefined) months[idx].inquiries += 1;
  }
  for (const prop of allProperties) {
    const dt = new Date(prop.createdAt);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const idx = monthIdxMap.get(key);
    if (idx !== undefined) months[idx].listings += 1;
  }

  return NextResponse.json({
    stats: {
      totalProperties,
      activeListings,
      pendingListings,
      soldOrRentedListings,
      totalUsers,
      totalInquiries,
      scheduledVisits,
      totalAgents,
    },
    charts: {
      performanceChart,
      monthlyChart: months,
      categoryChart,
    },
    recentActivities: recentActivities.map((a) => ({
      id: String(a._id),
      actorName: a.actorName,
      action: a.action,
      entityType: a.entityType,
      summary: a.summary,
      createdAt: a.createdAt,
    })),
    recentInquiries: recentInquiries.map((inq) => ({
      id: String(inq._id),
      customerName: inq.customerName,
      customerEmail: inq.customerEmail,
      propertyTitle: inq.propertyTitle,
      status: inq.status,
      createdAt: inq.createdAt,
    })),
    recentProperties: recentProperties.map((p) => ({
      id: String(p._id),
      title: p.title,
      slug: p.slug,
      priceDisplay: p.priceDisplay,
      listingType: p.listingType,
      status: p.status,
      featured: p.featured,
      featuredImage: p.featuredImage || p.images?.[0] || '/images/villa-azure.jpg',
      city: p.location?.city || '',
      createdAt: p.createdAt,
    })),
  });
}
