'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PlusCircle,
  Settings,
  Star,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Properties', href: '/admin/properties', icon: Building2 },
  { label: 'Add Property', href: '/admin/properties/new', icon: PlusCircle },
  { label: 'Categories', href: '/admin/categories', icon: FolderKanban },
  { label: 'Agents', href: '/admin/agents', icon: UserCheck },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Inquiries', href: '/admin/inquiries', icon: MessageSquareText },
  { label: 'Appointments', href: '/admin/appointments', icon: CalendarCheck },
  { label: 'Reviews', href: '/admin/reviews', icon: Star },
  { label: 'Media Library', href: '/admin/media', icon: Images },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Website Settings', href: '/admin/settings', icon: Settings },
  { label: 'Admin Profile', href: '/admin/profile', icon: UserCog },
] as const;

export function AdminShell({
  admin,
  children,
}: {
  admin: { name: string; email: string; avatar: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    if (href === '/admin/properties') {
      return pathname === '/admin/properties' || (pathname.startsWith('/admin/properties/') && pathname !== '/admin/properties/new');
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut({ callbackUrl: '/login' });
    } finally {
      setLoggingOut(false);
    }
  };

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto pb-3">
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-200/75 px-4 py-4">
          <Link href="/admin" className="flex items-center gap-2.5 overflow-hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1769ff] to-[#102a56] text-white shadow-md shadow-[#1769ff]/25">
              <Building2 className="h-4.5 w-4.5" />
            </span>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold tracking-[0.14em] text-[#102a56]">
                  ELITE <span className="text-[#1769ff]">ESTATES</span>
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Admin Console
                </p>
              </div>
            )}
          </Link>

          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-[#f3f5f8] text-slate-500 transition hover:text-[#1769ff]"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="mt-3 space-y-1 px-2.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => isMobile && setMobileOpen(false)}
                title={collapsed && !isMobile ? item.label : undefined}
                className={cn(
                  'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all',
                  active
                    ? 'bg-[#1769ff] text-white shadow-md shadow-[#1769ff]/25'
                    : 'text-[#17243a]/75 hover:bg-[#f3f5f8] hover:text-[#102a56]'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    active ? 'text-white' : 'text-slate-500 group-hover:text-[#1769ff]'
                  )}
                />
                {(!collapsed || isMobile) && (
                  <span className="truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Logout */}
      <div className="shrink-0 border-t border-slate-200/75 p-3">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && (
            <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#17243a]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 hidden border-r border-slate-200/80 bg-white/90 backdrop-blur-xl transition-all duration-300 lg:block',
          collapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#102a56]/45 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-300',
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        )}
      >
        {/* Top Glass Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-[#f3f5f8] text-[#102a56] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1769ff]">
                  ELITE ESTATES Platform
                </p>
                <p className="text-xs text-slate-500">
                  Real-time MongoDB Administration
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <Link
                href="/"
                target="_blank"
                className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#102a56] shadow-sm transition hover:border-[#1769ff]/40 hover:text-[#1769ff] sm:inline-flex"
              >
                <span>View Site</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>

              <Link
                href="/admin/properties/new"
                className="btn-primary-blue inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Add Property</span>
              </Link>

              <Link
                href="/admin/profile"
                className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-[#f3f5f8] py-1 pl-1 pr-3 transition hover:border-[#1769ff]/40"
              >
                <div className="relative h-7 w-7 overflow-hidden rounded-full border border-white">
                  <Image
                    src={admin.avatar || '/images/agent-elena.jpg'}
                    alt={admin.name}
                    fill
                    className="object-cover"
                    sizes="28px"
                  />
                </div>
                <span className="hidden text-xs font-bold text-[#102a56] md:inline">
                  {admin.name}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-label="Logout"
                title="Logout"
                className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {loggingOut ? 'Logging out...' : 'Logout'}
                </span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
