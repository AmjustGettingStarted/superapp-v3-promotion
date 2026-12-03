'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';

export const STAGE_TRANSITION_DURATION = 0.8;
export const STAGE_TRANSITION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const GESTURE_COOLDOWN_MS = 450;

interface UseSectionCrossfadeOptions {
  totalPages: number;
  initialPage?: number;
  getActiveScrollContainer?: (pageIndex: number) => HTMLElement | null;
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
 * Shared pinned-stage crossfade controller.
 * Drives discrete swift in-place transitions using the reference 0.8s [0.22, 1, 0.36, 1] curve.
 */
export function useSectionCrossfade({
  totalPages,
  initialPage = 0,
  getActiveScrollContainer,
  onBeforeNavigate,
  onProgressUpdate,
  onPageSettled,
}: UseSectionCrossfadeOptions): UseSectionCrossfadeResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activePage, setActivePage] = useState<number>(initialPage);
  const activePageRef = useRef<number>(initialPage);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const isAnimatingRef = useRef<boolean>(false);
  const lastTransitionEndTimeRef = useRef<number>(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);

  const stageProgress = useMotionValue<number>(initialPage);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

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

  // Helper: check if the current slide can scroll internally before transitioning pages
  const canScrollInternally = useCallback(
    (direction: 'up' | 'down') => {
      const el = getActiveScrollContainer?.(activePageRef.current);
      if (!el) return false;
      if (el.scrollHeight <= el.clientHeight + 2) return false;
      if (direction === 'up') return el.scrollTop > 2;
      return el.scrollTop + el.clientHeight < el.scrollHeight - 2;
    },
    [getActiveScrollContainer]
  );

  // Wheel gesture interceptor (disabled under prefers-reduced-motion)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const now = Date.now();

      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }

      if (now - lastTransitionEndTimeRef.current < GESTURE_COOLDOWN_MS) {
        e.preventDefault();
        return;
      }

      if (e.deltaY > 12) {
        if (canScrollInternally('down')) return;
        if (activePageRef.current < totalPages - 1) {
          e.preventDefault();
          nextPage();
        }
      } else if (e.deltaY < -12) {
        if (canScrollInternally('up')) return;
        if (activePageRef.current > 0) {
          e.preventDefault();
          prevPage();
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [canScrollInternally, nextPage, prefersReducedMotion, prevPage, totalPages]);

  // Touch swipe interceptor (disabled under prefers-reduced-motion)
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

      if (isAnimatingRef.current) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      const now = Date.now();
      if (now - lastTransitionEndTimeRef.current < GESTURE_COOLDOWN_MS) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      if (deltaY > 25) {
        if (canScrollInternally('down')) return;
        if (activePageRef.current < totalPages - 1) {
          if (e.cancelable) e.preventDefault();
          nextPage();
        }
      } else if (deltaY < -25) {
        if (canScrollInternally('up')) return;
        if (activePageRef.current > 0) {
          if (e.cancelable) e.preventDefault();
          prevPage();
        }
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [canScrollInternally, nextPage, prefersReducedMotion, prevPage, totalPages]);

  // Keyboard vertical navigation
  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnimatingRef.current) {
        if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) {
          e.preventDefault();
        }
        return;
      }

      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        if (activePageRef.current < totalPages - 1 && !canScrollInternally('down')) {
          e.preventDefault();
          nextPage();
        }
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        if (activePageRef.current > 0 && !canScrollInternally('up')) {
          e.preventDefault();
          prevPage();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canScrollInternally, nextPage, prefersReducedMotion, prevPage, totalPages]);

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
