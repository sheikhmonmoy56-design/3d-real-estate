'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Menu, X, ArrowRight, LogOut, ShieldCheck, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavbarSessionUser {
  name?: string | null;
  email?: string | null;
  role?: 'customer' | 'admin';
}

const NAV_ITEMS = [
  { label: 'Home', href: '/#home' },
  { label: 'Properties', href: '/#properties' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#footer-contact' },
];

export function Navbar({
  onActionClick,
  solid = false,
}: {
  onActionClick?: (action: 'Login' | 'Get Started') => void;
  solid?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [activeItem, setActiveItem] = useState(
    pathname.startsWith('/properties') ? 'Properties' : 'Home'
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState<NavbarSessionUser | null>(null);

  const isLightHeader = solid || scrolled || pathname !== '/';

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    label: string,
    href: string
  ) => {
    setActiveItem(label);
    setMobileOpen(false);
    const hash = href.split('#')[1];
    if (pathname === '/' && hash) {
      const target = document.getElementById(hash);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', `#${hash}`);
      }
    }
  };

  const triggerAction = (action: 'Login' | 'Get Started') => {
    onActionClick?.(action);
    if (action === 'Get Started') {
      if (pathname !== '/') {
        router.push('/#properties');
        return;
      }
      const target =
        document.getElementById('properties') ??
        document.getElementById('search-panel');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setNotice(
      action === 'Login'
        ? 'Private Client Login — Enter your credentials via the ELITE ESTATES concierge desk.'
        : 'Begin your search below to discover curated luxury residences.'
    );
  };

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active) setSessionUser(data?.user ?? null);
      })
      .catch(() => {
        if (active) setSessionUser(null);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'w-full transition-all duration-300',
          isLightHeader
            ? 'border-b border-[#bfdbfe]/80 bg-[#eff5ff]/92 backdrop-blur-xl shadow-[0_12px_36px_-15px_rgba(16,42,86,0.16)]'
            : 'border-b border-white/70 bg-gradient-to-b from-[#061226]/55 to-[#061226]/20 backdrop-blur-md'
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/#home"
          onClick={() => setActiveItem('Home')}
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <span
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-105',
              isLightHeader
                ? 'bg-gradient-to-br from-[#1769ff] to-[#102a56] text-white shadow-md shadow-[#1769ff]/25'
                : 'border border-white/35 bg-white/18 text-white backdrop-blur-md'
            )}
          >
            <Building2 className="h-4.5 w-4.5" />
          </span>
          <span
            className={cn(
              'text-sm font-extrabold tracking-[0.16em] transition-colors sm:text-base',
              isLightHeader ? 'text-[#102a56]' : 'text-white'
            )}
          >
            ELITE{' '}
            <span className={isLightHeader ? 'text-[#1769ff]' : 'text-sky-300'}>
              ESTATES
            </span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeItem === item.label;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.label, item.href)}
                className={cn(
                  'relative rounded-full px-4 py-2 text-sm font-medium transition-colors',
                  isLightHeader
                    ? isActive
                      ? 'text-[#1769ff]'
                      : 'text-[#17243a]/75 hover:text-[#102a56]'
                    : isActive
                      ? 'text-white'
                      : 'text-white/80 hover:text-white'
                )}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="floating-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={cn(
                      'absolute inset-0 -z-10 rounded-full',
                      isLightHeader
                        ? 'bg-[#1769ff]/8 ring-1 ring-[#1769ff]/20'
                        : 'bg-white/20 ring-1 ring-white/40'
                    )}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Side Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {sessionUser ? (
            <>
              {sessionUser.role === 'admin' && (
                <Link
                  href="/admin"
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition',
                    isLightHeader
                      ? 'bg-[#1769ff]/10 text-[#1769ff] hover:bg-[#1769ff]/18'
                      : 'border border-white/25 bg-white/15 text-white hover:bg-white/25'
                  )}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Admin</span>
                </Link>
              )}
              <Link
                href="/login"
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition',
                  isLightHeader
                    ? 'text-[#17243a] hover:bg-[#f3f5f8] hover:text-[#102a56]'
                    : 'text-white/90 hover:bg-white/15 hover:text-white'
                )}
              >
                <User className="h-3.5 w-3.5" />
                <span className="max-w-[120px] truncate">
                  {sessionUser.name?.split(' ')[0] || 'Account'}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void signOut({ callbackUrl: '/' })}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition',
                  isLightHeader
                    ? 'border border-slate-200 bg-white text-[#17243a] hover:bg-[#f3f5f8]'
                    : 'border border-white/25 bg-white/15 text-white hover:bg-white/25'
                )}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className={cn(
                'rounded-full px-4 py-2 text-sm font-semibold transition',
                isLightHeader
                  ? 'text-[#17243a] hover:bg-[#f3f5f8] hover:text-[#102a56]'
                  : 'text-white/90 hover:bg-white/15 hover:text-white'
              )}
            >
              Login
            </Link>
          )}
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => triggerAction('Get Started')}
            className={cn(
              'group inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition-all',
              isLightHeader
                ? 'btn-primary-blue text-white'
                : 'bg-white text-[#1769ff] shadow-[0_12px_28px_-10px_rgba(4,12,28,0.5)] hover:bg-[#f3f5f8]'
            )}
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </motion.button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className={cn(
            'inline-flex h-10 w-10 items-center justify-center rounded-xl border transition md:hidden',
            isLightHeader
              ? 'border-slate-200/80 bg-[#f3f5f8] text-[#102a56] hover:bg-white'
              : 'border-white/30 bg-white/15 text-white hover:bg-white/25'
          )}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        </div>
      </motion.div>

      {/* Responsive Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="glass-nav mx-4 mt-2 max-w-7xl overflow-hidden rounded-2xl p-4 sm:mx-6 md:hidden"
          >
            <nav className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.label, item.href)}
                  className={cn(
                    'rounded-xl px-4 py-2.5 text-sm font-semibold transition',
                    activeItem === item.label
                      ? 'bg-[#1769ff]/10 text-[#1769ff]'
                      : 'text-[#17243a] hover:bg-[#f3f5f8]'
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-200/80 pt-3">
              {sessionUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut({ callbackUrl: '/' });
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-[#17243a]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-[#17243a]"
                >
                  Login
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  triggerAction('Get Started');
                }}
                className="btn-primary-blue rounded-xl py-2.5 text-sm font-semibold text-white"
              >
                Get Started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Floating Action Feedback Pill */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-auto mt-2.5 flex max-w-md items-center justify-between gap-3 rounded-full border border-[#1769ff]/20 bg-white/95 px-4 py-2 text-xs font-medium text-[#102a56] shadow-lg backdrop-blur-xl"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="font-semibold text-[#1769ff]"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
