import 'server-only';
import { connectToDatabase } from '@/lib/mongodb';
import { Property } from '@/models/Property';
import { User } from '@/models/User';
import { Inquiry } from '@/models/Inquiry';
import { Appointment } from '@/models/Appointment';
import { Agent } from '@/models/Agent';
import { ActivityLog } from '@/models/ActivityLog';
import { Category } from '@/models/Category';

export interface AdminOverviewPayload {
  stats: {
    totalProperties: number;
    activeListings: number;
    pendingListings: number;
    soldOrRentedListings: number;
    totalUsers: number;
    totalInquiries: number;
    scheduledVisits: number;
    totalAgents: number;
  };
  charts: {
    performanceChart: Array<{ name: string; views: number; valueM: number }>;
    monthlyChart: Array<{ key: string; label: string; inquiries: number; listings: number }>;
    categoryChart: Array<{ name: string; count: number }>;
  };
  recentActivities: Array<{
    id: string;
    actorName: string;
    action: string;
    entityType: string;
    summary: string;
    createdAt: string;
  }>;
  recentInquiries: Array<{
    id: string;
    customerName: string;
    customerEmail: string;
    propertyTitle: string;
    status: string;
    createdAt: string;
  }>;
  recentProperties: Array<{
    id: string;
    title: string;
    slug: string;
    priceDisplay: string;
    listingType: string;
    status: string;
    featured: boolean;
    featuredImage: string;
    city: string;
    createdAt: string;
  }>;
}

export async function getAdminOverviewData(): Promise<AdminOverviewPayload> {
  await connectToDatabase();

  const [
    allProperties,
    allInquiries,
    totalUsers,
    scheduledVisits,
    totalAgents,
    recentActivities,
    categories,
  ] = await Promise.all([
    Property.find()
      .sort({ createdAt: -1 })
      .select(
        'title slug priceDisplay propertyType listingType status featured featuredImage images location.city views price categoryId createdAt'
      )
      .lean(),
    Inquiry.find()
      .sort({ createdAt: -1 })
      .select('customerName customerEmail propertyTitle status createdAt')
      .lean(),
    User.countDocuments({ role: 'customer' }),
    Appointment.countDocuments({
      status: { $in: ['Pending', 'Approved', 'Rescheduled'] },
    }),
    Agent.countDocuments(),
    ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .select('actorName action entityType summary createdAt')
      .lean(),
    Category.find().select('name').lean(),
  ]);

  let activeListings = 0;
  let pendingListings = 0;
  let soldOrRentedListings = 0;

  const catMap = new Map(categories.map((c) => [String(c._id), c.name]));
  const categoryCounts = new Map<string, number>();

  const now = new Date();
  const months: Array<{ key: string; label: string; inquiries: number; listings: number }> = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short' });
    months.push({ key, label, inquiries: 0, listings: 0 });
  }
  const monthIdxMap = new Map(months.map((m, idx) => [m.key, idx]));

  for (const p of allProperties) {
    if (p.status === 'active') activeListings += 1;
    else if (p.status === 'pending') pendingListings += 1;
    else if (p.status === 'sold' || p.status === 'rented') soldOrRentedListings += 1;

    const label =
      (p.categoryId && catMap.get(String(p.categoryId))) || p.propertyType || 'Other';
    categoryCounts.set(label, (categoryCounts.get(label) || 0) + 1);

    const dt = new Date(p.createdAt);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const idx = monthIdxMap.get(key);
    if (idx !== undefined) months[idx].listings += 1;
  }

  for (const inq of allInquiries) {
    const dt = new Date(inq.createdAt);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const idx = monthIdxMap.get(key);
    if (idx !== undefined) months[idx].inquiries += 1;
  }

  const categoryChart = Array.from(categoryCounts.entries()).map(([name, count]) => ({
    name,
    count,
  }));

  const performanceChart = [...allProperties]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 6)
    .map((p) => ({
      name: p.title.length > 20 ? `${p.title.slice(0, 18)}…` : p.title,
      views: p.views || 0,
      valueM: Number(((p.price || 0) / 1_000_000).toFixed(2)),
    }));

  return {
    stats: {
      totalProperties: allProperties.length,
      activeListings,
      pendingListings,
      soldOrRentedListings,
      totalUsers,
      totalInquiries: allInquiries.length,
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
      createdAt: new Date(a.createdAt).toISOString(),
    })),
    recentInquiries: allInquiries.slice(0, 6).map((inq) => ({
      id: String(inq._id),
      customerName: inq.customerName,
      customerEmail: inq.customerEmail,
      propertyTitle: inq.propertyTitle,
      status: inq.status,
      createdAt: new Date(inq.createdAt).toISOString(),
    })),
    recentProperties: allProperties.slice(0, 5).map((p) => ({
      id: String(p._id),
      title: p.title,
      slug: p.slug,
      priceDisplay: p.priceDisplay,
      listingType: p.listingType,
      status: p.status,
      featured: Boolean(p.featured),
      featuredImage: p.featuredImage || p.images?.[0] || '/images/villa-azure.jpg',
      city: p.location?.city || '',
      createdAt: new Date(p.createdAt).toISOString(),
    })),
  };
}
