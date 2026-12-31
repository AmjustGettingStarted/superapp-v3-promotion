'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';

interface LenisContextValue {
  lenis: Lenis | null;
  pause: () => void;
  resume: () => void;
}

const LenisContext = createContext<LenisContextValue>({
  lenis: null,
  pause: () => {},
  resume: () => {},
});

export function useLenis() {
  return useContext(LenisContext);
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Respect reduced motion: don't hijack scroll if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      virtualScroll: ({ event, deltaX, deltaY }) =>
        !event.defaultPrevented &&
        !document.documentElement.hasAttribute('data-popup-open') &&
        Math.abs(deltaY) >= Math.abs(deltaX),
      wheelMultiplier: 1,
      touchMultiplier: 1.8,
    });

    lenisRef.current = lenis;
    queueMicrotask(() => {
      setLenisInstance(lenis);
    });

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      setLenisInstance(null);
    };
  }, []);

  const pause = () => {
    if (lenisRef.current) {
      lenisRef.current.stop();
      document.documentElement.classList.add('lenis-stopped');
    }
  };

  const resume = () => {
    if (lenisRef.current) {
      lenisRef.current.start();
      document.documentElement.classList.remove('lenis-stopped');
    }
  };

  return (
    <LenisContext.Provider value={{ lenis: lenisInstance, pause, resume }}>
      {children}
    </LenisContext.Provider>
  );
}
