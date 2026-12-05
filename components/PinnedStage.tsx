'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSectionCrossfade } from '@/hooks/useSectionCrossfade';
import { HeroTransitionStage } from './HeroTransitionStage';
import type { DissolveOrigin } from './PixelDissolveOverlay';
import {
  NAVIGATE_PAGE_EVENT,
  broadcastStageChange,
} from '@/lib/downloadTrigger';

interface PinnedStageProps {
  whyDownloadSlot: React.ReactNode;
  downloadSlot: React.ReactNode;
}

const TOTAL_STAGE_PAGES = 2; // 0: Hero, 1: Features (WhyDownload & Download flow normally below)

export function PinnedStage({ whyDownloadSlot, downloadSlot }: PinnedStageProps) {
  const resetCarouselToHomeRef = useRef<(() => void) | null>(null);
  const [dissolveOrigin, setDissolveOrigin] = useState<DissolveOrigin | null>(null);
  const isDissolving = Boolean(dissolveOrigin);

  const {
    activePage,
    isAnimating,
    prefersReducedMotion,
    stageProgress,
    goToPage,
  } = useSectionCrossfade({
    totalPages: TOTAL_STAGE_PAGES,
    initialPage: 0,
    isBlocked: isDissolving,
    onBeforeNavigate: (fromPage, toPage) => {
      if (fromPage >= 1 && toPage === 0) {
        resetCarouselToHomeRef.current?.();
      }
    },
    onProgressUpdate: (latest) => {
      broadcastStageChange({ activePage: Math.round(latest), isDarkPage: false });
    },
    onPageSettled: (page) => {
      broadcastStageChange({ activePage: page, isDarkPage: false });
    },
  });

  // Handle initial hash navigation (#features, #why-download, #store-download)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash === '#features') {
      queueMicrotask(() => goToPage(1, { instant: true }));
    } else if (hash === '#why-download' || hash === '#store-download') {
      queueMicrotask(() => {
        goToPage(1, { instant: true });
        requestAnimationFrame(() => {
          document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'auto' });
        });
      });
    }
  }, [goToPage]);

  // Listen for programmatic navigation requests
  useEffect(() => {
    const handleNavigate = (e: Event) => {
      const detail = (e as CustomEvent<{ pageIndex: number }>).detail;
      if (typeof detail?.pageIndex === 'number') {
        if (detail.pageIndex <= 1) {
          window.scrollTo({ top: 0, behavior: 'auto' });
          goToPage(detail.pageIndex);
        } else {
          goToPage(1, { instant: true });
          const targetId = detail.pageIndex === 2 ? 'why-download' : 'store-download';
          requestAnimationFrame(() => {
            document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
          });
        }
      }
    };
    window.addEventListener(NAVIGATE_PAGE_EVENT, handleNavigate);
    return () => window.removeEventListener(NAVIGATE_PAGE_EVENT, handleNavigate);
  }, [goToPage]);

  const handleStartFeatures = useCallback(
    (origin?: DissolveOrigin) => {
      if (prefersReducedMotion || !origin) {
        goToPage(1);
        return;
      }
      if (!isDissolving) {
        setDissolveOrigin(origin);
      }
    },
    [goToPage, isDissolving, prefersReducedMotion]
  );

  const handleDissolveOpaqueReady = useCallback(() => {
    goToPage(1, { instant: true });
  }, [goToPage]);

  const handleDissolveComplete = useCallback(() => {
    setDissolveOrigin(null);
  }, []);

  if (prefersReducedMotion) {
    return (
      <>
        <HeroTransitionStage
          stageProgress={stageProgress}
          activePage={0}
          isAnimating={false}
          prefersReducedMotion
          registerResetToHome={(fn) => {
            resetCarouselToHomeRef.current = fn;
          }}
        />
        {whyDownloadSlot}
        {downloadSlot}
      </>
    );
  }

  return (
    <>
      <HeroTransitionStage
        stageProgress={stageProgress}
        activePage={activePage}
        isAnimating={isAnimating}
        prefersReducedMotion={false}
        dissolveOrigin={dissolveOrigin}
        isDissolving={isDissolving}
        onStartFeatures={handleStartFeatures}
        onDissolveOpaqueReady={handleDissolveOpaqueReady}
        onDissolveComplete={handleDissolveComplete}
        registerResetToHome={(fn) => {
          resetCarouselToHomeRef.current = fn;
        }}
      />
      {whyDownloadSlot}
      {downloadSlot}
    </>
  );
}
