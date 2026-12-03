'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { motion, useTransform } from 'motion/react';
import { useSectionCrossfade } from '@/hooks/useSectionCrossfade';
import { HeroTransitionStage } from './HeroTransitionStage';
import {
  NAVIGATE_PAGE_EVENT,
  broadcastStageChange,
} from '@/lib/downloadTrigger';

interface PinnedStageProps {
  whyDownloadSlot: React.ReactNode;
  downloadSlot: React.ReactNode;
}

const TOTAL_PAGES = 4; // 0: Hero, 1: Features, 2: Why download, 3: Download + Footer

export function PinnedStage({ whyDownloadSlot, downloadSlot }: PinnedStageProps) {
  const darkBroadcastRef = useRef(false);
  const resetCarouselToHomeRef = useRef<(() => void) | null>(null);

  const page2ScrollRef = useRef<HTMLDivElement>(null);
  const page3ScrollRef = useRef<HTMLDivElement>(null);

  const syncDarkBroadcast = useCallback((page: number, isDark: boolean) => {
    if (darkBroadcastRef.current !== isDark) {
      darkBroadcastRef.current = isDark;
      broadcastStageChange({ activePage: page, isDarkPage: isDark });
    }
  }, []);

  const getActiveScrollContainer = useCallback((pageIndex: number) => {
    if (pageIndex === 2) return page2ScrollRef.current;
    if (pageIndex === 3) return page3ScrollRef.current;
    return null;
  }, []);

  const {
    activePage,
    isAnimating,
    prefersReducedMotion,
    isDesktop,
    stageProgress,
    goToPage,
  } = useSectionCrossfade({
    totalPages: TOTAL_PAGES,
    initialPage: 0,
    getActiveScrollContainer,
    onBeforeNavigate: (fromPage, toPage) => {
      if (fromPage >= 1 && toPage === 0) {
        resetCarouselToHomeRef.current?.();
      }
      const targetEl = getActiveScrollContainer(toPage);
      if (targetEl) targetEl.scrollTop = 0;
    },
    onProgressUpdate: (latest) => {
      syncDarkBroadcast(Math.round(latest), latest >= 2.5);
    },
    onPageSettled: (page) => {
      syncDarkBroadcast(page, page === 3);
      broadcastStageChange({ activePage: page, isDarkPage: page === 3 });
    },
  });

  // Handle initial hash navigation (#features, #why-download, #store-download)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash === '#features') {
      queueMicrotask(() => goToPage(1, { instant: true }));
    } else if (hash === '#why-download') {
      queueMicrotask(() => goToPage(2, { instant: true }));
    } else if (hash === '#store-download') {
      queueMicrotask(() => goToPage(3, { instant: true }));
    }
  }, [goToPage]);

  // Listen for programmatic navigation requests
  useEffect(() => {
    const handleNavigate = (e: Event) => {
      const detail = (e as CustomEvent<{ pageIndex: number }>).detail;
      if (typeof detail?.pageIndex === 'number') {
        goToPage(detail.pageIndex);
      }
    };
    window.addEventListener(NAVIGATE_PAGE_EVENT, handleNavigate);
    return () => window.removeEventListener(NAVIGATE_PAGE_EVENT, handleNavigate);
  }, [goToPage]);

  // Hero+Features layer (pages 0 & 1) dissolves out on 1 -> 2
  const heroFeaturesOpacity = useTransform(stageProgress, [1, 1.45], [1, 0]);
  const heroFeaturesScale = useTransform(stageProgress, [1, 1.45], [1, 0.99]);

  // Why download layer (page 2): dissolves in 1.2 -> 1.85, out 2 -> 2.45
  const whyOpacity = useTransform(stageProgress, [1.2, 1.85, 2, 2.45], [0, 1, 1, 0]);
  const whyScale = useTransform(stageProgress, [1.2, 1.85, 2, 2.45], [0.98, 1, 1, 0.99]);

  // Download + Footer layer (page 3): dissolves in 2.2 -> 2.85
  const downloadOpacity = useTransform(stageProgress, [2.2, 2.85], [0, 1]);
  const downloadScale = useTransform(stageProgress, [2.2, 2.85], [0.98, 1]);

  // Reduced motion: disable all crossfades, normal stacked vertical scrolling
  if (prefersReducedMotion) {
    return (
      <>
        <HeroTransitionStage
          stageProgress={stageProgress}
          activePage={0}
          isAnimating={false}
          prefersReducedMotion
          onNavigatePage={goToPage}
          registerResetToHome={(fn) => {
            resetCarouselToHomeRef.current = fn;
          }}
        />
        {whyDownloadSlot}
        {downloadSlot}
      </>
    );
  }

  const isHeroOrFeaturesActive = activePage === 0 || activePage === 1;
  const isWhyActive = activePage === 2;
  const isDownloadActive = activePage === 3;

  return (
    <div className="relative w-full h-[100svh] min-h-[100svh] overflow-hidden bg-[#f6f7fb]">
      {/* Layer 0 & 1: Hero <-> Features Stage */}
      <motion.div
        style={{
          opacity: heroFeaturesOpacity,
          scale: isDesktop ? heroFeaturesScale : 1,
          willChange: isAnimating && activePage <= 2 ? 'opacity' : 'auto',
        }}
        aria-hidden={!isHeroOrFeaturesActive}
        inert={!isHeroOrFeaturesActive ? true : undefined}
        className={`absolute inset-0 origin-center ${
          isHeroOrFeaturesActive ? 'pointer-events-auto z-20' : 'pointer-events-none z-0'
        }`}
      >
        <HeroTransitionStage
          stageProgress={stageProgress}
          activePage={activePage}
          isAnimating={isAnimating}
          prefersReducedMotion={false}
          onNavigatePage={goToPage}
          registerResetToHome={(fn) => {
            resetCarouselToHomeRef.current = fn;
          }}
        />
      </motion.div>

      {/* Layer 2: Why Download Page */}
      <motion.div
        ref={page2ScrollRef}
        style={{
          opacity: whyOpacity,
          scale: isDesktop ? whyScale : 1,
          willChange: isAnimating && activePage >= 1 && activePage <= 3 ? 'opacity' : 'auto',
        }}
        aria-hidden={!isWhyActive}
        inert={!isWhyActive ? true : undefined}
        className={`absolute inset-0 overflow-y-auto overscroll-contain origin-center bg-white ${
          isWhyActive ? 'pointer-events-auto z-20' : 'pointer-events-none z-0'
        }`}
      >
        {whyDownloadSlot}
      </motion.div>

      {/* Layer 3: Download + Footer Finale (Dark Brand Ink) */}
      <motion.div
        ref={page3ScrollRef}
        style={{
          opacity: downloadOpacity,
          scale: isDesktop ? downloadScale : 1,
          willChange: isAnimating && activePage >= 2 ? 'opacity' : 'auto',
        }}
        aria-hidden={!isDownloadActive}
        inert={!isDownloadActive ? true : undefined}
        className={`absolute inset-0 overflow-y-auto overscroll-contain origin-center bg-[#0f172a] ${
          isDownloadActive ? 'pointer-events-auto z-20' : 'pointer-events-none z-0'
        }`}
      >
        {downloadSlot}
      </motion.div>
    </div>
  );
}
