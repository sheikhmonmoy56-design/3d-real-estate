'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState, useSyncExternalStore } from 'react';

const HeroAmbient3DScene = dynamic(() => import('./HeroAmbient3DScene'), {
  ssr: false,
  loading: () => null,
});

const emptySubscribe = () => () => {};

function canRenderHero3D(): boolean {
  if (typeof window === 'undefined') return false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallMobile = window.innerWidth < 768;
  if (reducedMotion || isSmallMobile) return false;

  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function HeroAmbient3DLoader({
  pointerOffset,
}: {
  pointerOffset?: { x: number; y: number };
}) {
  const enabled = useSyncExternalStore(
    emptySubscribe,
    canRenderHero3D,
    () => false
  );
  const [idleReady, setIdleReady] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    const activate = () => {
      if (!cancelled) setIdleReady(true);
    };

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(activate, { timeout: 900 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }

    const timer = window.setTimeout(activate, 450);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [enabled]);

  if (!enabled || !idleReady) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 opacity-85"
    >
      <HeroAmbient3DScene pointerOffset={pointerOffset} />
    </div>
  );
}
