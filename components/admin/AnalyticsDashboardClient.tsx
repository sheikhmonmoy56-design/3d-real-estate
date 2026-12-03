'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Eye, Info, Percent, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminSkeleton } from './AdminPrimitives';

interface AnalyticsPayload {
  summary: {
    totalViews: number;
    totalInquiries: number;
    totalAppointments: number;
    inquiryToViewRate: number;
    bookingConversionRate: number;
    leadCloseRate: number;
  };
  charts: {
    mostViewed: Array<{ title: string; fullTitle: string; views: number; city: string }>;
    topLocations: Array<{ city: string; views: number; listings: number }>;
    monthlyInquiries: Array<{ month: string; inquiries: number; bookings: number }>;
    buyVsRent: Array<{ type: string; count: number; totalViews: number }>;
    statusDistribution: Array<{ status: string; count: number }>;
    agentPerformance: Array<{ name: string; listings: number; views: number; tours: number }>;
  };
  measurementMethods: Array<{ metric: string; method: string }>;
}

const CHART_PALETTE = ['#1769ff', '#0ea5e9', '#102a56', '#60a5fa', '#94a3b8'];

export function AnalyticsDashboardClient() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/admin/analytics', { cache: 'no-store' });
        if (res.ok) {
          setData((await res.json()) as AnalyticsPayload);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <AdminSkeleton rows={6} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
          Portfolio & Lead Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Real-time MongoDB aggregations across property views, inquiries, appointments, and advisor performance.
        </p>
      </div>

      {/* Conversion & Views Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-white bg-white/95 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Property Views</span>
            <Eye className="h-4 w-4 text-[#1769ff]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-[#102a56]">
            {data.summary.totalViews.toLocaleString()}
          </p>
        </div>

        <div className="rounded-3xl border border-white bg-white/95 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>View → Inquiry Rate</span>
            <Percent className="h-4 w-4 text-[#1769ff]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-[#1769ff]">
            {data.summary.inquiryToViewRate}%
          </p>
        </div>

        <div className="rounded-3xl border border-white bg-white/95 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Inquiry → Booking Rate</span>
            <TrendingUp className="h-4 w-4 text-[#1769ff]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-[#102a56]">
            {data.summary.bookingConversionRate}%
          </p>
        </div>

        <div className="rounded-3xl border border-white bg-white/95 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Lead Close Rate</span>
            <BarChart3 className="h-4 w-4 text-[#1769ff]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-emerald-600">
            {data.summary.leadCloseRate}%
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Most Viewed Properties */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-[#102a56]">
            Most Viewed Properties
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.mostViewed} margin={{ left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="title" tick={{ fontSize: 10 }} interval={0} angle={-12} textAnchor="end" height={45} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="views" name="Views" fill="#1769ff" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Inquiries & Bookings */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-[#102a56]">
            Monthly Inquiries & Bookings
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.charts.monthlyInquiries} margin={{ left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="inquiries" name="Inquiries" stroke="#1769ff" fill="#1769ff" fillOpacity={0.18} />
                <Area type="monotone" dataKey="bookings" name="Appointments" stroke="#102a56" fill="#102a56" fillOpacity={0.1} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Locations */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-[#102a56]">
            Most Popular Locations (By Views)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.topLocations} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="city" tick={{ fontSize: 11 }} width={110} />
                <Tooltip />
                <Bar dataKey="views" name="Total Views" fill="#0ea5e9" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Agent Performance */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-[#102a56]">
            Agent Performance (Views & Tours)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.agentPerformance} margin={{ left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="views" name="Portfolio Views" fill="#1769ff" radius={[6, 6, 0, 0]} />
                <Bar dataKey="listings" name="Listings" fill="#102a56" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Buy vs Rent */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-[#102a56]">
            Buy vs Rent Distribution
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.charts.buyVsRent}
                  dataKey="count"
                  nameKey="type"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {data.charts.buyVsRent.map((item, i) => (
                    <Cell key={item.type} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs">
            {data.charts.buyVsRent.map((b, i) => (
              <span key={b.type} className="flex items-center gap-1.5 font-semibold">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: CHART_PALETTE[i % CHART_PALETTE.length] }}
                />
                {b.type}: {b.count}
              </span>
            ))}
          </div>
        </div>

        {/* Status Distribution */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-[#102a56]">
            Property Status Distribution
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.statusDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Listings" fill="#102a56" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Measurement Methodology */}
      <div className="rounded-3xl border border-[#1769ff]/20 bg-white/95 p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Info className="h-4 w-4 text-[#1769ff]" />
          <h2 className="text-base font-bold text-[#102a56]">
            Metric Measurement Methodology
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {data.measurementMethods.map((m) => (
            <div
              key={m.metric}
              className="rounded-2xl border border-slate-100 bg-[#f3f5f8]/70 p-4"
            >
              <p className="text-xs font-bold text-[#1769ff]">{m.metric}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {m.method}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
