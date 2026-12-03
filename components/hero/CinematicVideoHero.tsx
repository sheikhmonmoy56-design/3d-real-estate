'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Award,
  Building2,
  Compass,
  MapPin,
  Users,
} from 'lucide-react';
import { HeroAmbient3DLoader } from './HeroAmbient3DLoader';
import { cn } from '@/lib/utils';

interface HeroSceneChapter {
  image: string;
  alt: string;
  motion: {
    scaleFrom: number;
    scaleTo: number;
    xFrom: string;
    xTo: string;
    yFrom: string;
    yTo: string;
  };
}

const HERO_CHAPTERS: HeroSceneChapter[] = [
  {
    image: '/images/villa-azure.jpg',
    alt: 'Modern architectural white limestone and glass luxury villa with expansive turquoise infinity pool and clear daylight sky',
    motion: {
      scaleFrom: 1.03,
      scaleTo: 1.11,
      xFrom: '0%',
      xTo: '-2.2%',
      yFrom: '0%',
      yTo: '-0.8%',
    },
  },
  {
    image: '/images/penthouse-celeste.jpg',
    alt: 'Luxury sky penthouse terrace overlooking the city skyline at twilight with infinity plunge pool and brushed silver railings',
    motion: {
      scaleFrom: 1.11,
      scaleTo: 1.03,
      xFrom: '-1.8%',
      xTo: '1.6%',
      yFrom: '0.8%',
      yTo: '-0.6%',
    },
  },
  {
    image: '/images/estate-sovereign.jpg',
    alt: 'Twin architectural luxury estate pavilions framing a central reflecting pool and manicured coastal lawns in warm sunlight',
    motion: {
      scaleFrom: 1.02,
      scaleTo: 1.1,
      xFrom: '1.8%',
      xTo: '-1.2%',
      yFrom: '-0.5%',
      yTo: '0.6%',
    },
  },
  {
    image: '/images/pavilion-horizon.jpg',
    alt: 'Cantilevered glass pavilion architectural home perched over coastal waters with lap pool and silver steel columns',
    motion: {
      scaleFrom: 1.1,
      scaleTo: 1.03,
      xFrom: '2%',
      xTo: '-1.6%',
      yFrom: '0%',
      yTo: '-0.5%',
    },
  },
  {
    image: '/images/waterfront-cove.jpg',
    alt: 'Contemporary waterfront residence with glass facade, private yacht dock, and turquoise marina waters',
    motion: {
      scaleFrom: 1.03,
      scaleTo: 1.11,
      xFrom: '-1.6%',
      xTo: '1.8%',
      yFrom: '-0.6%',
      yTo: '0.5%',
    },
  },
  {
    image: '/images/interior-atrium.jpg',
    alt: 'Double-height luxury villa living room interior with white marble floors, glass staircase, and panoramic ocean views',
    motion: {
      scaleFrom: 1.11,
      scaleTo: 1.03,
      xFrom: '0%',
      xTo: '-1.5%',
      yFrom: '0.6%',
      yTo: '-0.6%',
    },
  },
];

const FLOATING_STATS = [
  {
    value: '120+',
    label: 'Exclusive Properties',
    icon: Building2,
  },
  {
    value: '10K+',
    label: 'Happy Clients',
    icon: Users,
  },
  {
    value: '15+ Years',
    label: 'Real Estate Excellence',
    icon: Award,
  },
] as const;

const SCENE_DURATION_MS = 2800;
const emptySubscribe = () => () => {};

export function CinematicVideoHero({
  hasMp4,
  hasWebm,
  heroBadge = 'MALIBU · TRIBECA · MIAMI · ASPEN',
  heroHeading = 'Private Homes',
  heroHighlight = 'Coast to Skyline.',
  heroDescription = 'Direct representation for coastal villas, waterfront compounds, and full-floor penthouses across our four flagship markets.',
}: {
  hasMp4: boolean;
  hasWebm: boolean;
  heroBadge?: string;
  heroHeading?: string;
  heroHighlight?: string;
  heroDescription?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const heroRef = useRef<HTMLElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const hasVideoSource = (hasMp4 || hasWebm) && !videoFailed;
  const activeChapter = HERO_CHAPTERS[chapterIdx] ?? HERO_CHAPTERS[0];

  // Mouse-driven perspective & floating card parallax
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 120, damping: 24, mass: 0.7 });
  const smoothY = useSpring(rawY, { stiffness: 120, damping: 24, mass: 0.7 });

  const card1X = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const card1Y = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);
  const card2X = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const card2Y = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const card3X = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const card3Y = useTransform(smoothY, [-0.5, 0.5], [12, -12]);

  const glowX = useTransform(smoothX, [-0.5, 0.5], ['35%', '65%']);
  const glowY = useTransform(smoothY, [-0.5, 0.5], ['25%', '75%']);
  const ambientRadial = useMotionTemplate`radial-gradient(650px circle at ${glowX} ${glowY}, rgba(23,105,255,0.22), transparent 68%)`;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (prefersReducedMotion) return;
      const rect = heroRef.current?.getBoundingClientRect();
      if (!rect) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rawX.set(nx);
      rawY.set(ny);
      setPointerOffset({ x: nx * 2, y: ny * 2 });
    },
    [prefersReducedMotion, rawX, rawY]
  );

  const handleMouseLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
    setPointerOffset({ x: 0, y: 0 });
  }, [rawX, rawY]);

  // Fast, continuous background scene advance like an ambient film reel
  useEffect(() => {
    if (hasVideoSource || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setChapterIdx((prev) => (prev + 1) % HERO_CHAPTERS.length);
    }, SCENE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [hasVideoSource, prefersReducedMotion]);

  // Preload upcoming scene images cleanly for zero-flicker crossfade
  useEffect(() => {
    if (hasVideoSource || typeof window === 'undefined') return;
    const nextIdx = (chapterIdx + 1) % HERO_CHAPTERS.length;
    const preloader = new window.Image();
    preloader.src = HERO_CHAPTERS[nextIdx].image;
  }, [chapterIdx, hasVideoSource]);

  const handleScrollDown = () => {
    const target =
      document.getElementById('search-panel') ??
      document.getElementById('properties');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cardTransforms = [
    { x: card1X, y: card1Y, floatDuration: 5.2, delay: 0.35 },
    { x: card2X, y: card2Y, floatDuration: 5.9, delay: 0.48 },
    { x: card3X, y: card3Y, floatDuration: 5.5, delay: 0.6 },
  ];

  return (
    <section
      id="home"
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="ELITE ESTATES Full-Screen Luxury Villa Showcase"
      className="relative flex min-h-screen min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#071429] text-white"
    >
      {/* 1. Full-Viewport Video Background OR Seamless Fast Architectural Film Reel */}
      <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden">
        {hasVideoSource ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/images/villa-azure.jpg"
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover object-center"
          >
            {hasWebm && (
              <source src="/videos/luxury-villa.webm" type="video/webm" />
            )}
            {hasMp4 && (
              <source src="/videos/luxury-villa.mp4" type="video/mp4" />
            )}
          </video>
        ) : (
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={activeChapter.image}
              initial={{
                opacity: 0,
                scale: prefersReducedMotion ? 1 : activeChapter.motion.scaleFrom,
                x: prefersReducedMotion ? '0%' : activeChapter.motion.xFrom,
                y: prefersReducedMotion ? '0%' : activeChapter.motion.yFrom,
              }}
              animate={{
                opacity: 1,
                scale: prefersReducedMotion
                  ? activeChapter.motion.scaleFrom
                  : activeChapter.motion.scaleTo,
                x: prefersReducedMotion
                  ? activeChapter.motion.xFrom
                  : activeChapter.motion.xTo,
                y: prefersReducedMotion
                  ? activeChapter.motion.yFrom
                  : activeChapter.motion.yTo,
              }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 0.85, ease: [0.4, 0, 0.2, 1] },
                scale: {
                  duration: SCENE_DURATION_MS / 1000 + 0.9,
                  ease: 'linear',
                },
                x: {
                  duration: SCENE_DURATION_MS / 1000 + 0.9,
                  ease: 'linear',
                },
                y: {
                  duration: SCENE_DURATION_MS / 1000 + 0.9,
                  ease: 'linear',
                },
              }}
              className="absolute inset-0 will-change-transform"
            >
              <Image
                src={activeChapter.image}
                alt={activeChapter.alt}
                fill
                priority
                loading="eager"
                quality={90}
                sizes="100vw"
                className="object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>
        )}

        {/* 2. Dark-to-Transparent Gradient Overlay with Subtle Blue Color Grading */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061226]/82 via-[#0b2045]/44 to-[#0a1d3d]/18" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#061226]/55 via-transparent to-[#061226]/80" />
        <div className="pointer-events-none absolute inset-0 bg-[#1769ff]/10 mix-blend-soft-light" />

        {/* Subtle interactive radial spotlight */}
        {isClient && !prefersReducedMotion && (
          <motion.div
            style={{ background: ambientRadial }}
            className="pointer-events-none absolute inset-0"
          />
        )}
      </div>

      {/* 3. Subtle Lazy-Loaded Three.js / R3F / Drei Depth & Particle Layer */}
      <HeroAmbient3DLoader pointerOffset={pointerOffset} />

      {/* Top Spacer for Fixed Floating Navbar */}
      <div className="h-24 shrink-0 sm:h-28" />

      {/* 4. Main Foreground Stage: Left-Center Editorial Content + Right Floating Glass Cards */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid w-full items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left-Center Hero Copy & CTAs */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.1 } },
            }}
            className="max-w-2xl space-y-6 lg:col-span-7"
          >
            {/* Small Badge */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/12 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-sky-100 backdrop-blur-md shadow-[0_8px_24px_-8px_rgba(0,0,0,0.4)]">
                <MapPin className="h-3.5 w-3.5 text-sky-300" />
                {heroBadge}
              </span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 22 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.68, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-white drop-shadow-[0_10px_28px_rgba(4,12,28,0.45)] sm:text-5xl md:text-6xl lg:text-[4.15rem]"
            >
              {heroHeading}
              <span className="mt-1 block bg-gradient-to-r from-white via-[#cbe3ff] to-[#60a5fa] bg-clip-text text-transparent">
                {heroHighlight}
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.62, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="max-w-xl text-base leading-relaxed text-slate-100/90 sm:text-lg"
            >
              {heroDescription}
            </motion.p>

            {/* Primary & Secondary CTA Buttons */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.62, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <motion.a
                href="#properties"
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#1769ff] shadow-[0_20px_42px_-12px_rgba(4,16,40,0.6)] transition-colors hover:bg-[#f3f5f8]"
              >
                <span>Explore Properties</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </motion.a>

              <motion.a
                href="#search-panel"
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/12 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-white/75 hover:bg-white/20"
              >
                <Compass className="h-4 w-4 text-sky-300" />
                <span>Discover More</span>
              </motion.a>
            </motion.div>
          </motion.div>

          {/* 5. Three Floating Glass Cards */}
          <div className="hidden md:flex md:flex-row md:flex-wrap md:justify-end md:gap-4 lg:col-span-5 lg:flex-col lg:items-end lg:gap-5">
            {FLOATING_STATS.map((stat, idx) => {
              const Icon = stat.icon;
              const motionSpec = cardTransforms[idx];
              const offsetAlign =
                idx === 0
                  ? 'lg:mr-10'
                  : idx === 1
                    ? 'lg:mr-0'
                    : 'lg:mr-16';

              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, x: 24, y: 12 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{
                    duration: 0.72,
                    delay: motionSpec.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { x: motionSpec.x, y: motionSpec.y }
                  }
                  className={cn('w-64', offsetAlign)}
                >
                  <motion.div
                    animate={
                      prefersReducedMotion ? undefined : { y: [0, -7, 0] }
                    }
                    transition={{
                      duration: motionSpec.floatDuration,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="flex items-center gap-4 rounded-2xl border border-white/30 bg-white/14 px-5 py-4 backdrop-blur-xl shadow-[0_24px_48px_-14px_rgba(5,16,38,0.5)] transition-colors hover:border-white/50 hover:bg-white/20"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-gradient-to-br from-[#1769ff]/80 to-[#102a56]/90 text-white shadow-inner">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-mono text-2xl font-extrabold tracking-tight text-white">
                        {stat.value}
                      </p>
                      <p className="text-xs font-medium tracking-wide text-slate-100/85">
                        {stat.label}
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Minimal Scroll Cue Only (No video player control bar) */}
      <div className="relative z-20 flex justify-center pb-14 pt-2 sm:pb-16">
        <button
          type="button"
          onClick={handleScrollDown}
          aria-label="Scroll to explore properties"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-bold tracking-[0.2em] text-white/90 backdrop-blur-md transition hover:border-white/55 hover:bg-white/20"
        >
          <span>SCROLL TO EXPLORE</span>
          <motion.span
            animate={prefersReducedMotion ? undefined : { y: [0, 3, 0] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <ArrowDown className="h-3.5 w-3.5 text-sky-300" />
          </motion.span>
        </button>
      </div>
    </section>
  );
}
