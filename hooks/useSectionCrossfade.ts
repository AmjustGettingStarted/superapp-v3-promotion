'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, type MotionValue } from 'motion/react';

export const STAGE_TRANSITION_DURATION = 0.8;
export const STAGE_TRANSITION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const GESTURE_COOLDOWN_MS = 450;
const TOP_SETTLE_MS = 280;

interface UseSectionCrossfadeOptions {
  totalPages?: number;
  initialPage?: number;
  isBlocked?: boolean;
  onBeforeNavigate?: (fromPage: number, toPage: number) => void;
  onProgressUpdate?: (latest: number) => void;
  onPageSettled?: (pageIndex: number) => void;
}

export interface UseSectionCrossfadeResult {
  activePage: number;
  isAnimating: boolean;
  prefersReducedMotion: boolean;
  isDesktop: boolean;
  stageProgress: MotionValue<number>;
  goToPage: (targetPage: number, options?: { instant?: boolean }) => void;
  nextPage: () => void;
  prevPage: () => void;
}

/**
 * Hero <-> Features crossfade controller (pages 0 and 1).
 * Once on Features (page 1), vertical scroll flows naturally down the rest of the document.
 * Scrolling back to the very top and resting briefly allows returning to Hero (page 0).
 */
export function useSectionCrossfade({
  totalPages = 2,
  initialPage = 0,
  isBlocked = false,
  onBeforeNavigate,
  onProgressUpdate,
  onPageSettled,
}: UseSectionCrossfadeOptions = {}): UseSectionCrossfadeResult {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const [activePage, setActivePage] = useState<number>(initialPage);
  const activePageRef = useRef<number>(initialPage);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const isAnimatingRef = useRef<boolean>(false);
  const isBlockedRef = useRef<boolean>(isBlocked);
  const lastTransitionEndTimeRef = useRef<number>(0);
  const atTopSinceRef = useRef<number>(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    isBlockedRef.current = isBlocked;
  }, [isBlocked]);

  const stageProgress = useMotionValue<number>(initialPage);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Track when window.scrollY has rested at the top for Features -> Hero return
  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) return;
    const syncScrollTop = () => {
      if (window.scrollY <= 2) {
        if (atTopSinceRef.current === 0) {
          atTopSinceRef.current = Date.now();
        }
      } else {
        atTopSinceRef.current = 0;
      }
    };
    syncScrollTop();
    window.addEventListener('scroll', syncScrollTop, { passive: true });
    return () => window.removeEventListener('scroll', syncScrollTop);
  }, [prefersReducedMotion]);

  const goToPage = useCallback(
    (rawTarget: number, options?: { instant?: boolean }) => {
      const targetPage = Math.max(0, Math.min(totalPages - 1, rawTarget));
      const currentPage = activePageRef.current;

      if (isAnimatingRef.current || targetPage === currentPage) return;

      onBeforeNavigate?.(currentPage, targetPage);

      if (prefersReducedMotion || options?.instant) {
        activePageRef.current = targetPage;
        setActivePage(targetPage);
        stageProgress.set(targetPage);
        onProgressUpdate?.(targetPage);
        onPageSettled?.(targetPage);
        return;
      }

      isAnimatingRef.current = true;
      setIsAnimating(true);
      activePageRef.current = targetPage;
      setActivePage(targetPage);

      animate(stageProgress, targetPage, {
        duration: STAGE_TRANSITION_DURATION,
        ease: STAGE_TRANSITION_EASE,
        onUpdate: (latest) => {
          onProgressUpdate?.(latest);
        },
        onComplete: () => {
          isAnimatingRef.current = false;
          setIsAnimating(false);
          lastTransitionEndTimeRef.current = Date.now();
          if (window.scrollY <= 2) {
            atTopSinceRef.current = Date.now();
          }
          onPageSettled?.(targetPage);
        },
      });
    },
    [
      onBeforeNavigate,
      onPageSettled,
      onProgressUpdate,
      prefersReducedMotion,
      stageProgress,
      totalPages,
    ]
  );

  const nextPage = useCallback(() => {
    goToPage(activePageRef.current + 1);
  }, [goToPage]);

  const prevPage = useCallback(() => {
    goToPage(activePageRef.current - 1);
  }, [goToPage]);

  // Wheel gesture interceptor ONLY at page top for Hero <-> Features
  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const now = Date.now();
      const scrollY = window.scrollY;

      if (isAnimatingRef.current || isBlockedRef.current) {
        e.preventDefault();
        return;
      }

      if (now - lastTransitionEndTimeRef.current < GESTURE_COOLDOWN_MS && scrollY <= 4) {
        e.preventDefault();
        return;
      }

      // On Hero (page 0): downward scroll transitions to Features instead of skipping past Hero
      if (activePageRef.current === 0 && e.deltaY > 12) {
        e.preventDefault();
        nextPage();
        return;
      }

      // On Features (page 1) resting at top of document: upward scroll transitions back to Hero
      if (
        activePageRef.current === 1 &&
        e.deltaY < -12 &&
        scrollY <= 2 &&
        atTopSinceRef.current > 0 &&
        now - atTopSinceRef.current >= TOP_SETTLE_MS
      ) {
        e.preventDefault();
        prevPage();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [nextPage, prefersReducedMotion, prevPage]);

  // Touch swipe interceptor ONLY at page top for Hero <-> Features
  useEffect(() => {
    if (prefersReducedMotion) return;

    let touchStartY = 0;
    let touchStartX = 0;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartY = e.touches[0].clientY;
        touchStartX = e.touches[0].clientX;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const currentY = e.touches[0].clientY;
      const currentX = e.touches[0].clientX;
      const deltaY = touchStartY - currentY; // positive = swipe up = go next
      const deltaX = touchStartX - currentX;

      if (Math.abs(deltaX) > Math.abs(deltaY)) return;

      const scrollY = window.scrollY;
      if (scrollY > 4 && activePageRef.current === 1) return;

      if (isAnimatingRef.current || isBlockedRef.current) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      const now = Date.now();
      if (now - lastTransitionEndTimeRef.current < GESTURE_COOLDOWN_MS && scrollY <= 4) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      if (activePageRef.current === 0 && deltaY > 25) {
        if (e.cancelable) e.preventDefault();
        nextPage();
      } else if (
        activePageRef.current === 1 &&
        deltaY < -25 &&
        scrollY <= 2 &&
        atTopSinceRef.current > 0 &&
        now - atTopSinceRef.current >= TOP_SETTLE_MS
      ) {
        if (e.cancelable) e.preventDefault();
        prevPage();
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [nextPage, prefersReducedMotion, prevPage]);

  // Keyboard vertical navigation at top of page
  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (window.scrollY > 4 && activePageRef.current === 1) return;

      if (isAnimatingRef.current || isBlockedRef.current) {
        if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) {
          e.preventDefault();
        }
        return;
      }

      if (activePageRef.current === 0 && ['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        nextPage();
      } else if (activePageRef.current === 1 && window.scrollY <= 2 && ['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        prevPage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextPage, prefersReducedMotion, prevPage]);

  return {
    activePage,
    isAnimating,
    prefersReducedMotion,
    isDesktop,
    stageProgress,
    goToPage,
    nextPage,
    prevPage,
  };
}
