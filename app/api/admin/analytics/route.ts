import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { Property } from '@/models/Property';
import { Inquiry } from '@/models/Inquiry';
import { Appointment } from '@/models/Appointment';
import { Agent } from '@/models/Agent';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const [properties, inquiries, appointments, agents] = await Promise.all([
    Property.find()
      .select('title views location.city listingType status agentId')
      .lean(),
    Inquiry.find().select('status createdAt').lean(),
    Appointment.find().select('createdAt agentId').lean(),
    Agent.find().select('name').lean(),
  ]);

  const totalViews = properties.reduce((acc, p) => acc + (p.views || 0), 0);
  const totalInquiries = inquiries.length;
  const totalAppointments = appointments.length;
  const completedLeads = inquiries.filter((i) => i.status === 'Completed').length;

  const inquiryToViewRate =
    totalViews > 0 ? Number(((totalInquiries / totalViews) * 100).toFixed(2)) : 0;
  const bookingConversionRate =
    totalInquiries > 0
      ? Number(((totalAppointments / totalInquiries) * 100).toFixed(1))
      : 0;
  const leadCloseRate =
    totalInquiries > 0
      ? Number(((completedLeads / totalInquiries) * 100).toFixed(1))
      : 0;

  // Most viewed properties
  const mostViewed = [...properties]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 6)
    .map((p) => ({
      title: p.title.length > 22 ? `${p.title.slice(0, 20)}…` : p.title,
      fullTitle: p.title,
      views: p.views || 0,
      city: p.location?.city || '',
    }));

  // Most popular locations (sum of views + listing count per city)
  const locMap = new Map<string, { city: string; views: number; listings: number }>();
  for (const p of properties) {
    const city = p.location?.city || 'Unspecified';
    const curr = locMap.get(city) || { city, views: 0, listings: 0 };
    curr.views += p.views || 0;
    curr.listings += 1;
    locMap.set(city, curr);
  }
  const topLocations = Array.from(locMap.values()).sort((a, b) => b.views - a.views);

  // Monthly inquiries (last 6 months)
  const now = new Date();
  const monthlyInquiries: Array<{ key: string; month: string; inquiries: number; bookings: number }> = [];
  for (let i = 5; i >= 0; i -= 1) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthlyInquiries.push({
      key: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`,
      month: dt.toLocaleString('en-US', { month: 'short' }),
      inquiries: 0,
      bookings: 0,
    });
  }
  const monthIdx = new Map(monthlyInquiries.map((m, idx) => [m.key, idx]));
  for (const inq of inquiries) {
    const dt = new Date(inq.createdAt);
    const idx = monthIdx.get(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`);
    if (idx !== undefined) monthlyInquiries[idx].inquiries += 1;
  }
  for (const ap of appointments) {
    const dt = new Date(ap.createdAt);
    const idx = monthIdx.get(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`);
    if (idx !== undefined) monthlyInquiries[idx].bookings += 1;
  }

  // Buy vs Rent statistics
  const buyVsRentMap = new Map<string, { type: string; count: number; totalViews: number }>();
  for (const p of properties) {
    const key = p.listingType;
    const curr = buyVsRentMap.get(key) || { type: key, count: 0, totalViews: 0 };
    curr.count += 1;
    curr.totalViews += p.views || 0;
    buyVsRentMap.set(key, curr);
  }
  const buyVsRent = Array.from(buyVsRentMap.values());

  // Property Status Distribution
  const statusCounts = new Map<string, number>();
  for (const p of properties) {
    statusCounts.set(p.status, (statusCounts.get(p.status) || 0) + 1);
  }
  const statusDistribution = Array.from(statusCounts.entries()).map(([status, count]) => ({
    status: status.charAt(0).toUpperCase() + status.slice(1),
    count,
  }));

  // Agent Performance
  const agentPerformance = agents.map((ag) => {
    const agId = String(ag._id);
    const agProps = properties.filter((p) => String(p.agentId) === agId);
    const agViews = agProps.reduce((s, p) => s + (p.views || 0), 0);
    const agTours = appointments.filter((ap) => String(ap.agentId) === agId).length;
    return {
      name: ag.name,
      listings: agProps.length,
      views: agViews,
      tours: agTours,
    };
  });

  return NextResponse.json({
    summary: {
      totalViews,
      totalInquiries,
      totalAppointments,
      inquiryToViewRate,
      bookingConversionRate,
      leadCloseRate,
    },
    charts: {
      mostViewed,
      topLocations,
      monthlyInquiries,
      buyVsRent,
      statusDistribution,
      agentPerformance,
    },
    measurementMethods: [
      {
        metric: 'Total Property Views',
        method:
          'Sum of Property.views across all listings in MongoDB, incremented atomically ($inc: { views: 1 }) via POST /api/properties/[id]/view whenever a visitor opens a property detail view.',
      },
      {
        metric: 'Inquiry-to-View Conversion Rate',
        method:
          '(Total Inquiry documents ÷ Total Property Views) × 100 across the live Inquiry and Property collections.',
      },
      {
        metric: 'Viewing Booking Conversion',
        method:
          '(Total Appointment documents ÷ Total Inquiry documents) × 100 comparing scheduled tour requests against incoming buyer inquiries.',
      },
      {
        metric: 'Agent Performance',
        method:
          'Aggregates assigned Property listings, cumulative listing views, and assigned Appointment records linked by agentId.',
      },
    ],
  });
}
