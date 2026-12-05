'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  MessageSquareText,
  RefreshCw,
  UserCheck,
  Users,
} from 'lucide-react';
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
import { AdminSkeleton, StatusBadge } from './AdminPrimitives';

interface OverviewPayload {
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

const PIE_COLORS = ['#1769ff', '#0ea5e9', '#102a56', '#60a5fa', '#64748b', '#93c5fd'];

export function DashboardOverviewClient({
  initialData = null,
}: {
  initialData?: OverviewPayload | null;
}) {
  const [data, setData] = useState<OverviewPayload | null>(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load overview statistics');
      const json = (await res.json()) as OverviewPayload;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialData) return;
    let cancelled = false;
    fetch('/api/admin/overview', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load overview statistics');
        return (await res.json()) as OverviewPayload;
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to fetch data');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialData]);

  if (loading && !data) return <AdminSkeleton rows={5} />;

  if (error && !data) {
    return (
      <div className="rounded-3xl border border-red-200 bg-white p-8 text-center">
        <p className="text-sm font-bold text-red-600">{error}</p>
        <button
          type="button"
          onClick={() => void loadOverview()}
          className="btn-primary-blue mt-4 rounded-xl px-5 py-2.5 text-xs font-bold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const statCards = [
    {
      label: 'Total Properties',
      value: data.stats.totalProperties,
      icon: Building2,
      tone: 'from-[#1769ff] to-[#102a56] text-white',
      href: '/admin/properties',
    },
    {
      label: 'Active Listings',
      value: data.stats.activeListings,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600 border border-emerald-200',
      href: '/admin/properties?status=active',
    },
    {
      label: 'Pending Listings',
      value: data.stats.pendingListings,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600 border border-amber-200',
      href: '/admin/properties?status=pending',
    },
    {
      label: 'Total Users',
      value: data.stats.totalUsers,
      icon: Users,
      tone: 'bg-sky-50 text-sky-600 border border-sky-200',
      href: '/admin/customers',
    },
    {
      label: 'Total Inquiries',
      value: data.stats.totalInquiries,
      icon: MessageSquareText,
      tone: 'bg-indigo-50 text-indigo-600 border border-indigo-200',
      href: '/admin/inquiries',
    },
    {
      label: 'Scheduled Visits',
      value: data.stats.scheduledVisits,
      icon: CalendarClock,
      tone: 'bg-blue-50 text-[#1769ff] border border-blue-200',
      href: '/admin/appointments',
    },
    {
      label: 'Total Agents',
      value: data.stats.totalAgents,
      icon: UserCheck,
      tone: 'bg-slate-100 text-[#102a56] border border-slate-200',
      href: '/admin/agents',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56] sm:text-3xl">
            Executive Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live portfolio intelligence, lead pipeline, and platform activity from MongoDB.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadOverview()}
          className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#102a56] shadow-sm transition hover:border-[#1769ff]/40 hover:text-[#1769ff]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Live Stats</span>
        </button>
      </div>

      {/* 7 Live KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          const isPrimary = idx === 0;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
            >
              <Link
                href={card.href}
                className="group flex h-full flex-col justify-between rounded-3xl border border-white bg-white/90 p-4 shadow-[0_14px_38px_-18px_rgba(16,42,86,0.12)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#1769ff]/35"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      isPrimary ? 'bg-gradient-to-br ' + card.tone : card.tone
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:text-[#1769ff]" />
                </div>
                <div className="mt-4">
                  <p className="font-mono text-2xl font-extrabold tracking-tight text-[#102a56]">
                    {card.value}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-500">
                    {card.label}
                  </p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Property Performance Chart */}
        <div className="rounded-3xl border border-white bg-white/90 p-6 shadow-[0_16px_44px_-20px_rgba(16,42,86,0.14)] backdrop-blur-xl lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#102a56]">
                Property Performance
              </h2>
              <p className="text-xs text-slate-500">Top residences by recorded views</p>
            </div>
            <Link
              href="/admin/analytics"
              className="text-xs font-semibold text-[#1769ff] hover:underline"
            >
              Full Analytics
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.performanceChart} margin={{ left: -16, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  interval={0}
                  angle={-14}
                  textAnchor="end"
                  height={48}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="views" name="Property Views" fill="#1769ff" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Inquiry Chart */}
        <div className="rounded-3xl border border-white bg-white/90 p-6 shadow-[0_16px_44px_-20px_rgba(16,42,86,0.14)] backdrop-blur-xl lg:col-span-4">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#102a56]">
              Monthly Inquiries
            </h2>
            <p className="text-xs text-slate-500">6-month lead & listing velocity</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.charts.monthlyChart} margin={{ left: -18, right: 8 }}>
                <defs>
                  <linearGradient id="inqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1769ff" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#1769ff" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="inquiries"
                  name="Inquiries"
                  stroke="#1769ff"
                  strokeWidth={2.5}
                  fill="url(#inqGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="listings"
                  name="Listings Added"
                  stroke="#102a56"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Property Category Chart */}
        <div className="rounded-3xl border border-white bg-white/90 p-6 shadow-[0_16px_44px_-20px_rgba(16,42,86,0.14)] backdrop-blur-xl lg:col-span-3">
          <div className="mb-2">
            <h2 className="text-base font-bold text-[#102a56]">
              Categories
            </h2>
            <p className="text-xs text-slate-500">Portfolio distribution</p>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.charts.categoryChart}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={44}
                  outerRadius={72}
                  paddingAngle={3}
                >
                  {data.charts.categoryChart.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5">
            {data.charts.categoryChart.slice(0, 4).map((c, idx) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="truncate">{c.name}</span>
                </span>
                <span className="font-mono font-bold text-[#102a56]">{c.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 3-Column Activity, Inquiries & Recent Properties */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Activities */}
        <div className="rounded-3xl border border-white bg-white/90 p-6 shadow-[0_16px_44px_-20px_rgba(16,42,86,0.12)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#102a56]">Recent Activities</h2>
            <Activity className="h-4 w-4 text-[#1769ff]" />
          </div>
          <div className="space-y-3">
            {data.recentActivities.map((act) => (
              <div
                key={act.id}
                className="rounded-2xl border border-slate-100 bg-[#f3f5f8]/70 px-3.5 py-2.5"
              >
                <p className="text-xs font-semibold text-[#102a56]">{act.summary}</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {act.actorName} · {new Date(act.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Inquiries */}
        <div className="rounded-3xl border border-white bg-white/90 p-6 shadow-[0_16px_44px_-20px_rgba(16,42,86,0.12)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#102a56]">Recent Inquiries</h2>
            <Link
              href="/admin/inquiries"
              className="text-xs font-semibold text-[#1769ff] hover:underline"
            >
              Manage All
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentInquiries.map((inq) => (
              <div
                key={inq.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-slate-100 bg-[#f3f5f8]/70 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#102a56]">
                    {inq.customerName}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {inq.propertyTitle}
                  </p>
                </div>
                <StatusBadge status={inq.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Recently Added Properties */}
        <div className="rounded-3xl border border-white bg-white/90 p-6 shadow-[0_16px_44px_-20px_rgba(16,42,86,0.12)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#102a56]">Recently Added</h2>
            <Link
              href="/admin/properties"
              className="text-xs font-semibold text-[#1769ff] hover:underline"
            >
              All Listings
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentProperties.map((prop) => (
              <Link
                key={prop.id}
                href={`/admin/properties/${prop.id}`}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-[#f3f5f8]/70 p-2.5 transition hover:border-[#1769ff]/30 hover:bg-white"
              >
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  <Image
                    src={prop.featuredImage || '/images/villa-azure.jpg'}
                    alt={prop.title}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#102a56]">
                    {prop.title}
                  </p>
                  <p className="font-mono text-[11px] font-semibold text-[#1769ff]">
                    {prop.priceDisplay}
                  </p>
                </div>
                <StatusBadge status={prop.status} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
