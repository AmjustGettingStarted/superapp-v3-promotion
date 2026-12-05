'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  motion,
  useTransform,
  AnimatePresence,
  type MotionValue,
} from 'motion/react';
import { ChevronLeft, ChevronRight, Power } from 'lucide-react';
import { PhoneFrame } from './PhoneFrame';
import { TopBar } from './TopBar';
import { PixelDissolveOverlay, type DissolveOrigin } from './PixelDissolveOverlay';
import { content } from '@/lib/siteConfig';
import { triggerDownloadPopover } from '@/lib/downloadTrigger';

const MIN_INDEX = 0; // img1.png
const DEFAULT_CENTER_INDEX = 2; // img3.png (center of 5-phone fan)
const MAX_INDEX = 4; // img5.png

interface HeroTransitionStageProps {
  stageProgress: MotionValue<number>;
  activePage: number;
  isAnimating: boolean;
  prefersReducedMotion: boolean;
  dissolveOrigin?: DissolveOrigin | null;
  isDissolving?: boolean;
  onStartFeatures?: (origin?: DissolveOrigin) => void;
  onDissolveOpaqueReady?: () => void;
  onDissolveComplete?: () => void;
  registerResetToHome?: (fn: () => void) => void;
}

function getFanTransform(offset: number): string {
  if (offset === 0) return 'perspective(1100px) rotateY(0deg) scale(1) translateY(-8px)';
  if (offset === -1) return 'perspective(1100px) rotateY(10deg) scale(0.9) translateY(0px)';
  if (offset === 1) return 'perspective(1100px) rotateY(-10deg) scale(0.9) translateY(0px)';
  if (offset <= -2) return 'perspective(1100px) rotateY(16deg) scale(0.8) translateY(6px)';
  return 'perspective(1100px) rotateY(-16deg) scale(0.8) translateY(6px)';
}

function StaticHeroCards({ className = '' }: { className?: string }) {
  const cards = content.hero.staticCards;
  return (
    <div aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <div className="absolute left-0 top-2 sm:top-4 z-30 bg-[#ffffff]/92 border border-[#e3e3e2] rounded-[16px] px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 max-w-[126px] sm:max-w-[168px]">
        <span className="w-2 h-2 rounded-full bg-[#421d24] shrink-0" />
        <span className="text-[11px] sm:text-xs font-medium text-[#292827] leading-tight">
          {cards[0]}
        </span>
      </div>

      <div className="absolute right-0 top-[44%] -translate-y-1/2 z-30 bg-[#ffffff]/92 border border-[#e3e3e2] rounded-[16px] px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 max-w-[122px] sm:max-w-[164px]">
        <span className="w-2 h-2 rounded-full bg-[#714cb6] shrink-0" />
        <span className="text-[11px] sm:text-xs font-medium text-[#292827] leading-tight">
          {cards[1]}
        </span>
      </div>

      <div className="absolute left-0 bottom-2 sm:bottom-5 z-30 bg-[#f2f0eb]/92 border border-[#e3e3e2] rounded-[16px] px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 max-w-[120px] sm:max-w-[160px]">
        <span className="w-2 h-2 rounded-full bg-[#0c4243] shrink-0" />
        <span className="text-[11px] sm:text-xs font-medium text-[#292827] leading-tight">
          {cards[2]}
        </span>
      </div>
    </div>
  );
}

interface PushToStartButtonProps {
  onPress: (origin?: DissolveOrigin) => void;
  isBeamActive: boolean;
  prefersReducedMotion: boolean;
  tabIndex?: number;
  buttonId?: string;
}

function PushToStartControl({
  onPress,
  isBeamActive,
  prefersReducedMotion,
  tabIndex = 0,
  buttonId,
}: PushToStartButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = () => {
    setIsPressed(true);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(10);
    }

    let origin: DissolveOrigin | undefined;
    const btn = buttonRef.current;
    const heroEl = btn?.closest('#hero');
    if (btn && heroEl) {
      const btnRect = btn.getBoundingClientRect();
      const heroRect = heroEl.getBoundingClientRect();
      if (heroRect.width > 0 && heroRect.height > 0) {
        const rawX = (btnRect.left + btnRect.width / 2 - heroRect.left) / heroRect.width;
        const rawY = 1 - (btnRect.top + btnRect.height / 2 - heroRect.top) / heroRect.height;
        origin = {
          x: Math.max(0.05, Math.min(0.95, rawX)),
          y: Math.max(0.05, Math.min(0.95, rawY)),
        };
      }
    }

    setTimeout(() => {
      setIsPressed(false);
      onPress(origin);
    }, prefersReducedMotion ? 0 : 110);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[132px] h-[132px] flex items-center justify-center">
        {/* Tick ring + rotating beam SVG (solid colour only) */}
        <svg
          viewBox="0 0 132 132"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <circle
            cx="66"
            cy="66"
            r="60"
            fill="none"
            stroke="#8b6670"
            strokeWidth="6"
            strokeDasharray="1.4 4.88"
          />
          <circle
            cx="66"
            cy="66"
            r="60"
            fill="none"
            stroke="#d4c7ff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="70 307"
            className={
              prefersReducedMotion
                ? undefined
                : isBeamActive
                ? 'animate-beam'
                : 'animate-beam animate-beam-paused'
            }
          />
        </svg>

        <button
          ref={buttonRef}
          id={buttonId}
          data-hero-cta="true"
          type="button"
          onClick={handleClick}
          tabIndex={tabIndex}
          aria-label={content.hero.startAriaLabel}
          className={`relative z-10 w-[104px] h-[104px] rounded-full bg-[#d4c7ff] hover:bg-[#e3daff] text-[#421d24] flex flex-col items-center justify-center gap-1 transition-transform duration-150 cursor-pointer pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f2f0eb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#421d24] ${
            isPressed ? 'scale-92' : 'active:scale-95'
          }`}
        >
          <Power className="w-6 h-6 stroke-[2]" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-tight leading-none">
            {content.hero.startLabel}
          </span>
        </button>
      </div>

      <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#f2f0eb]/75 select-none">
        {content.hero.pushToStartLabel}
      </span>

      <button
        type="button"
        onClick={triggerDownloadPopover}
        tabIndex={tabIndex}
        className="inline-flex min-h-[44px] items-center px-3 text-sm font-medium text-[#d4c7ff] underline underline-offset-4 hover:text-[#ffffff] cursor-pointer pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f2f0eb] rounded-lg"
      >
        {content.hero.downloadLinkLabel}
      </button>
    </div>
  );
}

export function HeroTransitionStage({
  stageProgress,
  activePage,
  isAnimating,
  prefersReducedMotion,
  dissolveOrigin = null,
  isDissolving = false,
  onStartFeatures,
  onDissolveOpaqueReady,
  onDissolveComplete,
  registerResetToHome,
}: HeroTransitionStageProps) {
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroPhoneAnchorRef = useRef<HTMLDivElement>(null);
  const centerSlotRef = useRef<HTMLDivElement>(null);
  const mobileSnapRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);

  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const activeView: 'hero' | 'features' = activePage === 0 ? 'hero' : 'features';
  const isFeaturesActive = activePage === 1 && !isAnimating && !isDissolving;
  const [hasEnteredFeatures, setHasEnteredFeatures] = useState(activePage >= 1);

  // Bounded index 0..4, defaulting to 2 (img3.png)
  const [activeIndex, setActiveIndex] = useState<number>(DEFAULT_CENTER_INDEX);

  const carouselItems = content.features.carouselItems;
  const totalItems = carouselItems.length;

  useEffect(() => {
    if (activePage >= 1 && !hasEnteredFeatures) {
      queueMicrotask(() => setHasEnteredFeatures(true));
    }
  }, [activePage, hasEnteredFeatures]);

  // Reset to img3 when returning to Hero
  useEffect(() => {
    registerResetToHome?.(() => {
      setActiveIndex(DEFAULT_CENTER_INDEX);
    });
  }, [registerResetToHome]);

  // Pause hero beam when hero is off-screen
  useEffect(() => {
    const el = heroSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsHeroVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const [dimensions, setDimensions] = useState({
    cardWidth: 184,
    cardHeight: 414,
    vw: 390,
    vh: 844,
  });
  const [heroTransform, setHeroTransform] = useState({
    deltaX: 0,
    deltaY: 40,
    scale: 0.85,
  });

  const updateMeasurements = useCallback(() => {
    if (typeof window === 'undefined') return;
    const vh = window.innerHeight;
    const vw = window.innerWidth;

    let cardHeight: number;
    let cardWidth: number;

    if (vw < 768) {
      cardHeight = Math.min(430, Math.max(240, Math.round(vh * 0.45)));
      cardWidth = Math.round(cardHeight * (928 / 2092));
      const maxMobileWidth = Math.round(vw * 0.54);
      if (cardWidth > maxMobileWidth) {
        cardWidth = maxMobileWidth;
        cardHeight = Math.round(cardWidth * (2092 / 928));
      }
    } else {
      const gapTotal = vw >= 1024 ? 88 : 56;
      const maxRowWidth = Math.min(vw - 96, 1152) - gapTotal;
      const maxCardWidth = Math.floor(maxRowWidth / 5);
      cardHeight = Math.min(440, Math.max(230, Math.round(vh * 0.48)));
      cardWidth = Math.round(cardHeight * (928 / 2092));
      if (cardWidth > maxCardWidth) {
        cardWidth = maxCardWidth;
        cardHeight = Math.round(cardWidth * (2092 / 928));
      }
    }

    setDimensions({ cardWidth, cardHeight, vw, vh });

    // Measure hero anchor vs features center slot dynamically
    if (heroPhoneAnchorRef.current && centerSlotRef.current) {
      const heroRect = heroPhoneAnchorRef.current.getBoundingClientRect();
      const slotRect = centerSlotRef.current.getBoundingClientRect();
      if (heroRect.height > 0 && slotRect.height > 0) {
        const deltaX = Math.round(
          heroRect.left + heroRect.width / 2 - (slotRect.left + slotRect.width / 2)
        );
        const deltaY = Math.round(
          heroRect.top + heroRect.height / 2 - (slotRect.top + slotRect.height / 2)
        );
        const scale = Number(Math.max(0.5, Math.min(1.25, heroRect.height / slotRect.height)).toFixed(3));
        setHeroTransform({ deltaX, deltaY, scale });
      }
    }
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(updateMeasurements);

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateMeasurements, 100);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
      if (resizeTimer) clearTimeout(resizeTimer);
    };
  }, [updateMeasurements]);

  const heroProgress = useTransform(stageProgress, (v) => Math.max(0, Math.min(1, v)));

  const heroBgScale = useTransform(heroProgress, [0, 1], [1, 1.03]);
  const heroBgOpacity = useTransform(heroProgress, [0, 0.7], [1, 0]);

  const heroContentY = useTransform(heroProgress, [0, 0.55], [0, -24]);
  const heroContentOpacity = useTransform(heroProgress, [0, 0.45], [1, 0]);
  const heroPointerEvents = useTransform(heroProgress, (v) => (v > 0.1 ? 'none' : 'auto'));

  const backdropScale = useTransform(heroProgress, [0, 1], [0.92, 1]);
  const backdropY = useTransform(heroProgress, [0, 1], [heroTransform.deltaY * 0.2, 0]);
  const backdropOpacity = useTransform(heroProgress, [0, 0.35], [0, 1]);

  const phoneX = useTransform(heroProgress, [0, 1], [heroTransform.deltaX, 0]);
  const phoneY = useTransform(heroProgress, [0, 1], [heroTransform.deltaY, 0]);
  const phoneScale = useTransform(heroProgress, [0, 1], [heroTransform.scale, 1]);

  const featuresHeaderY = useTransform(heroProgress, [0.25, 0.85], [18, 0]);
  const featuresHeaderOpacity = useTransform(heroProgress, [0.25, 0.85], [0, 1]);

  const controlsY = useTransform(heroProgress, [0.35, 0.9], [16, 0]);
  const controlsOpacity = useTransform(heroProgress, [0.35, 0.9], [0, 1]);
  const controlsPointerEvents = useTransform(heroProgress, (v) => (v >= 0.9 ? 'auto' : 'none'));

  const arrowsOpacity = useTransform(heroProgress, [0.35, 0.9], [0, 1]);

  const canGoPrev = activeIndex > MIN_INDEX;
  const canGoNext = activeIndex < MAX_INDEX;
  const isMdUp = dimensions.vw >= 768;

  const scrollSnapToIndex = useCallback(
    (targetIndex: number, smooth: boolean) => {
      const container = mobileSnapRef.current;
      if (!container) return;
      const slideWidth = container.clientWidth;
      if (slideWidth <= 0) return;
      container.scrollTo({
        left: targetIndex * slideWidth,
        behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto',
      });
    },
    [prefersReducedMotion]
  );

  // Sync mobile CSS scroll-snap container as soon as Features mounts (even under opaque dissolve)
  useEffect(() => {
    if (!isMdUp && activeView === 'features' && !isAnimating) {
      const raf = requestAnimationFrame(() => {
        scrollSnapToIndex(activeIndex, false);
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [isMdUp, activeView, isAnimating, activeIndex, scrollSnapToIndex]);

  const goToSlide = useCallback(
    (targetIndex: number) => {
      const bounded = Math.max(MIN_INDEX, Math.min(MAX_INDEX, targetIndex));
      setActiveIndex(bounded);
      if (!isMdUp) {
        scrollSnapToIndex(bounded, true);
      }
    },
    [isMdUp, scrollSnapToIndex]
  );

  const goPrev = useCallback(() => {
    goToSlide(activeIndex - 1);
  }, [activeIndex, goToSlide]);

  const goNext = useCallback(() => {
    goToSlide(activeIndex + 1);
  }, [activeIndex, goToSlide]);

  const handleMobileSnapScroll = useCallback(() => {
    const container = mobileSnapRef.current;
    if (!container) return;
    if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = requestAnimationFrame(() => {
      const slideWidth = container.clientWidth;
      if (slideWidth <= 0) return;
      const nextIdx = Math.max(
        MIN_INDEX,
        Math.min(MAX_INDEX, Math.round(container.scrollLeft / slideWidth))
      );
      setActiveIndex((prev) => (prev !== nextIdx ? nextIdx : prev));
    });
  }, []);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  // Horizontal arrow keys (bounded 0..4)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFeaturesActive && !prefersReducedMotion) return;
      if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, isFeaturesActive, prefersReducedMotion]);

  // Desktop horizontal trackpad wheel (bounded 0..4)
  const handleCarouselWheel = (e: React.WheelEvent) => {
    if (!isMdUp || (!isFeaturesActive && !prefersReducedMotion)) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 25) {
      if (e.deltaX > 0) goNext();
      else goPrev();
    }
  };

  const activeItem = carouselItems[activeIndex] || carouselItems[DEFAULT_CENTER_INDEX];
  const isHeroFeaturesAnimating = isAnimating && activePage <= 1;

  // Reduced-motion fallback: stacked Wine Hero + Parchment Features (normal scroll)
  if (prefersReducedMotion) {
    return (
      <>
        <section
          ref={heroSectionRef}
          id="hero"
          aria-label={content.hero.headline}
          className="relative w-full min-h-[100svh] bg-[#421d24] text-[#f2f0eb] flex flex-col justify-between overflow-hidden"
        >
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <pattern id="rm-hero-dots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#f2f0eb" fillOpacity="0.1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#rm-hero-dots)" />
          </svg>

          <TopBar />

          <div className="relative z-10 w-full max-w-[1200px] mx-auto px-5 sm:px-8 pt-4 pb-6 flex-1 grid grid-cols-1 md:grid-cols-12 items-center gap-6">
            <div className="md:col-span-6 flex flex-col items-start text-left">
              <h1 className="text-[36px] sm:text-[46px] lg:text-[58px] font-[460] text-[#f2f0eb] tracking-[-0.028em] leading-[1.0] max-w-lg">
                {content.hero.headline}
              </h1>
              <p className="mt-3 text-base text-[#f2f0eb]/85 max-w-md leading-[1.45]">
                {content.hero.supportingLine}
              </p>

              <div className="mt-6 hidden md:block">
                <PushToStartControl
                  buttonId="hero-get-app-cta-desktop"
                  onPress={() =>
                    document.getElementById('features')?.scrollIntoView({ behavior: 'auto' })
                  }
                  isBeamActive={false}
                  prefersReducedMotion
                />
              </div>
            </div>

            <div className="md:col-span-6 relative flex items-center justify-center py-2">
              <div className="relative w-full max-w-[340px] sm:max-w-[380px] h-[250px] sm:h-[320px] md:h-[400px] flex items-end justify-center">
                <div
                  aria-hidden="true"
                  className="w-[210px] sm:w-[250px] md:w-[300px] h-[92%] rounded-t-full bg-[#d4c7ff]"
                />
                <div className="absolute bottom-0 h-[94%] aspect-[928/2092]">
                  <PhoneFrame
                    screenImage="/assets/screens/img3.png"
                    alt={content.hero.headline}
                    priority
                    className="h-full w-full"
                  />
                </div>
                <StaticHeroCards className="absolute inset-0" />
              </div>
            </div>

            <div className="md:hidden flex justify-center pb-2">
              <PushToStartControl
                buttonId="hero-get-app-cta-mobile"
                onPress={() =>
                  document.getElementById('features')?.scrollIntoView({ behavior: 'auto' })
                }
                isBeamActive={false}
                prefersReducedMotion
              />
            </div>
          </div>
        </section>

        <section
          id="features"
          className="relative w-full min-h-[100svh] py-10 sm:py-14 bg-[#f2f0eb] text-[#292827] flex flex-col justify-between"
        >
          <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 text-left">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#421d24]">
              {content.features.eyebrow}
            </span>
            <h2 className="mt-1 text-[28px] sm:text-[36px] lg:text-[42px] font-[460] text-[#292827] tracking-[-0.022em] leading-[1.08]">
              {content.features.heading}
            </h2>
            <p className="mt-1.5 text-base text-[#666666] max-w-lg">
              {content.features.subheading}
            </p>
          </div>

          <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-8 my-6">
            {/* Mobile: native CSS scroll-snap */}
            <div className="md:hidden relative">
              <div
                ref={mobileSnapRef}
                onScroll={handleMobileSnapScroll}
                className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
                style={{ scrollSnapType: 'x mandatory' }}
              >
                {carouselItems.map((item) => (
                  <div
                    key={`rm-snap-${item.id}`}
                    className="w-full shrink-0 snap-center flex justify-center py-2"
                  >
                    <div style={{ width: dimensions.cardWidth, height: dimensions.cardHeight }}>
                      <PhoneFrame screenImage={item.screenImage} alt={item.title} className="h-full w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Desktop: 5-phone static 3D perspective fan */}
            <div className="hidden md:flex items-center justify-center gap-3 lg:gap-5">
              <button
                type="button"
                onClick={goPrev}
                disabled={!canGoPrev}
                aria-label="Previous feature"
                className={`w-11 h-11 flex items-center justify-center rounded-full bg-[#ffffff] border border-[#e3e3e2] text-[#292827] shrink-0 ${
                  canGoPrev ? 'cursor-pointer hover:bg-[#d4c7ff]' : 'opacity-35 pointer-events-none'
                }`}
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="flex items-center justify-center gap-4 lg:gap-6">
                {carouselItems.map((item, idx) => {
                  const offset = idx - activeIndex;
                  const isActive = offset === 0;
                  return (
                    <button
                      key={`rm-fan-${item.id}`}
                      type="button"
                      onClick={() => goToSlide(idx)}
                      aria-label={`${idx + 1} of ${totalItems}: ${item.title}`}
                      style={{
                        width: dimensions.cardWidth,
                        height: dimensions.cardHeight,
                        transform: getFanTransform(offset),
                        opacity: isActive ? 1 : Math.abs(offset) === 1 ? 0.9 : 0.75,
                        zIndex: isActive ? 20 : Math.abs(offset) === 1 ? 10 : 0,
                      }}
                      className="shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#421d24] rounded-2xl"
                    >
                      <PhoneFrame screenImage={item.screenImage} alt={item.title} className="h-full w-full" />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goNext}
                disabled={!canGoNext}
                aria-label="Next feature"
                className={`w-11 h-11 flex items-center justify-center rounded-full bg-[#ffffff] border border-[#e3e3e2] text-[#292827] shrink-0 ${
                  canGoNext ? 'cursor-pointer hover:bg-[#d4c7ff]' : 'opacity-35 pointer-events-none'
                }`}
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col items-start md:items-center">
            <div className="w-full max-w-md bg-[#ffffff] border border-[#e3e3e2] rounded-[16px] p-4 text-left">
              <div className="flex flex-wrap items-center gap-2">
                {activeItem.badge && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#d4c7ff] text-[#421d24]">
                    {activeItem.badge}
                  </span>
                )}
                <h3 className="text-base font-semibold text-[#292827] leading-tight">
                  {activeItem.title}
                </h3>
              </div>
              <p className="mt-1 text-sm text-[#666666] leading-snug">{activeItem.description}</p>
            </div>

            <div className="flex items-center justify-center self-center mt-2">
              {carouselItems.map((item, i) => (
                <button
                  key={`rm-dot-${item.id}`}
                  type="button"
                  onClick={() => goToSlide(i)}
                  aria-label={`Go to feature ${i + 1} of ${totalItems}`}
                  className="min-h-[44px] min-w-[28px] px-1.5 flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`block h-2 rounded-full ${
                      i === activeIndex ? 'w-6 bg-[#421d24]' : 'w-2 bg-[#292827]/25'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <section
      ref={heroSectionRef}
      id="hero"
      className="relative w-full h-[100svh] min-h-[100svh] overflow-hidden bg-[#421d24] select-none"
      aria-label={content.hero.headline}
    >
      {/* Layer 1: Flat Wine Hero Surface + Fine SVG Dot Grid */}
      <motion.div
        style={{
          scale: heroBgScale,
          opacity: heroBgOpacity,
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden bg-[#421d24]"
      >
        <svg aria-hidden="true" className="h-full w-full">
          <defs>
            <pattern id="hero-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#f2f0eb" fillOpacity="0.1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-dot-grid)" />
        </svg>
      </motion.div>

      {/* Layer 2: Non-Sticky Hero Header + Hero Copy + Lilac Arch + Cards + Push-to-Start */}
      <motion.div
        style={{
          opacity: heroContentOpacity,
          y: heroContentY,
          pointerEvents: heroPointerEvents as unknown as React.CSSProperties['pointerEvents'],
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        aria-hidden={activeView !== 'hero'}
        inert={activeView !== 'hero' ? true : undefined}
        className="absolute inset-0 z-20 w-full h-full flex flex-col justify-between"
      >
        <TopBar />

        <div className="w-full max-w-[1200px] mx-auto px-3 sm:px-8 pt-2 pb-4 sm:pb-6 flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 md:items-center md:gap-6 lg:gap-8">
          {/* Copy + Desktop Push-to-Start */}
          <div className="md:col-span-5 lg:col-span-6 px-2 sm:px-0 flex flex-col items-start text-left shrink-0">
            <h1 className="text-[34px] sm:text-[42px] lg:text-[58px] font-[460] text-[#f2f0eb] tracking-[-0.028em] leading-[1.0] max-w-lg">
              {content.hero.headline}
            </h1>
            <p className="mt-2 sm:mt-3 text-[15px] sm:text-base text-[#f2f0eb]/85 max-w-md leading-[1.4]">
              {content.hero.supportingLine}
            </p>

            {/* Desktop Thumb Action (hidden on mobile; mobile puts it at the bottom thumb zone) */}
            <div className="hidden md:flex mt-6">
              <PushToStartControl
                buttonId="hero-get-app-cta-desktop"
                onPress={(origin) => onStartFeatures?.(origin)}
                isBeamActive={isHeroVisible && activeView === 'hero' && !isDissolving}
                prefersReducedMotion={prefersReducedMotion}
                tabIndex={activeView === 'hero' ? 0 : -1}
              />
            </div>
          </div>

          {/* Middle Arch + Phone Anchor + 3 Static Flat Cards */}
          <div className="md:col-span-7 lg:col-span-6 relative flex-1 min-h-0 w-full flex items-center justify-center my-2 md:my-0 md:h-[420px] lg:h-[480px]">
            <div className="relative w-full max-w-[374px] sm:max-w-[420px] md:max-w-[460px] lg:max-w-[500px] h-full max-h-[290px] md:max-h-[440px] flex items-end justify-center">
              {/* Architectural hairline offset rectangle (desktop rich flat detail) */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute left-1/2 -translate-x-1/2 top-4 w-[240px] lg:w-[290px] h-[340px] lg:h-[395px] rounded-[16px] border border-[#f2f0eb]/18"
              />

              {/* Solid Lilac Arch behind phone */}
              <div
                aria-hidden="true"
                className="w-[176px] sm:w-[210px] md:w-[240px] lg:w-[286px] h-[94%] rounded-t-full bg-[#d4c7ff]"
              />

              {/* Invisible exact anchor that aligns Layer 4 center phone inside the arch */}
              <div
                ref={heroPhoneAnchorRef}
                aria-hidden="true"
                className="absolute bottom-0 h-[88%] md:h-[86%] aspect-[928/2092] pointer-events-none opacity-0"
              />

              {/* Three static flat cards */}
              <StaticHeroCards className="absolute inset-0" />
            </div>
          </div>

          {/* Mobile Thumb Zone */}
          <div className="md:hidden shrink-0 flex justify-center pt-1 pb-1">
            <PushToStartControl
              buttonId="hero-get-app-cta-mobile"
              onPress={(origin) => onStartFeatures?.(origin)}
              isBeamActive={isHeroVisible && activeView === 'hero' && !isDissolving}
              prefersReducedMotion={prefersReducedMotion}
              tabIndex={activeView === 'hero' ? 0 : -1}
            />
          </div>
        </div>
      </motion.div>

      {/* Layer 3: Expanding Parchment Features Surface (transform + opacity only) */}
      <motion.div
        style={{
          scale: backdropScale,
          y: backdropY,
          opacity: backdropOpacity,
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        className="absolute inset-0 bg-[#f2f0eb] pointer-events-none z-10 origin-center"
      />

      {/* Layer 4: Continuous Phone Glide -> 5-Card Features Showcase */}
      <div
        id="features"
        aria-hidden={activeView !== 'features'}
        inert={activeView !== 'features' ? true : undefined}
        className="relative z-30 w-full h-full flex flex-col justify-between pt-5 sm:pt-8 pb-7 sm:pb-5 pointer-events-none"
      >
        {/* Top: Left-aligned Section Heading */}
        <motion.div
          style={{
            opacity: featuresHeaderOpacity,
            y: featuresHeaderY,
            willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
          }}
          className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 text-left select-none shrink-0"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#421d24]">
            {content.features.eyebrow}
          </span>
          <h2 className="mt-0.5 text-[28px] sm:text-[36px] lg:text-[42px] font-[460] text-[#292827] tracking-[-0.022em] leading-[1.06]">
            {content.features.heading}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[#666666] max-w-lg leading-snug">
            {content.features.subheading}
          </p>
        </motion.div>

        {/* Middle: Mobile CSS Scroll-Snap / Desktop 5-Phone 3D Perspective Fan */}
        <div
          onWheel={handleCarouselWheel}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${content.hero.headline} features`}
          className="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-visible pointer-events-auto"
        >
          {/* Left & Right Bounded Arrow Controls */}
          <motion.div
            style={{ opacity: arrowsOpacity }}
            className={`absolute inset-x-2 sm:inset-x-4 lg:inset-x-8 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none z-40 ${
              isFeaturesActive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <button
              type="button"
              onClick={goPrev}
              disabled={!canGoPrev}
              aria-label="Previous feature"
              tabIndex={isFeaturesActive && canGoPrev ? 0 : -1}
              className={`w-11 h-11 flex items-center justify-center rounded-full bg-[#ffffff] border border-[#e3e3e2] text-[#292827] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#421d24] ${
                canGoPrev
                  ? 'pointer-events-auto hover:bg-[#d4c7ff] hover:border-[#421d24]/30 active:scale-95 cursor-pointer'
                  : 'opacity-35 pointer-events-none'
              }`}
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={!canGoNext}
              aria-label="Next feature"
              tabIndex={isFeaturesActive && canGoNext ? 0 : -1}
              className={`w-11 h-11 flex items-center justify-center rounded-full bg-[#ffffff] border border-[#e3e3e2] text-[#292827] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#421d24] ${
                canGoNext
                  ? 'pointer-events-auto hover:bg-[#d4c7ff] hover:border-[#421d24]/30 active:scale-95 cursor-pointer'
                  : 'opacity-35 pointer-events-none'
              }`}
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </motion.div>

          {/* Static Slot Measurement Anchor */}
          <div
            ref={centerSlotRef}
            style={{
              width: dimensions.cardWidth,
              height: dimensions.cardHeight,
            }}
            className="absolute pointer-events-none opacity-0 -z-50"
          />

          {/* Mobile (< md): gliding hero phone -> native CSS scroll-snap single-phone swipe */}
          {!isMdUp ? (
            <>
              {(activeView === 'hero' || isAnimating) && (
                <motion.div
                  style={{
                    x: phoneX,
                    y: phoneY,
                    scale: phoneScale,
                    willChange: isHeroFeaturesAnimating ? 'transform' : 'auto',
                  }}
                  className="relative w-full flex justify-center mx-auto pointer-events-none"
                >
                  <div
                    style={{
                      width: dimensions.cardWidth,
                      height: dimensions.cardHeight,
                    }}
                    className="shrink-0 mx-auto"
                  >
                    <PhoneFrame
                      screenImage={carouselItems[DEFAULT_CENTER_INDEX].screenImage}
                      alt={content.hero.headline}
                      priority
                      className="h-full w-full"
                    />
                  </div>
                </motion.div>
              )}

              {activeView === 'features' && !isAnimating && (
                <div
                  ref={mobileSnapRef}
                  onScroll={handleMobileSnapScroll}
                  className="w-full h-full flex items-center overflow-x-auto snap-x snap-mandatory no-scrollbar"
                  style={{ scrollSnapType: 'x mandatory' }}
                >
                  {carouselItems.map((item, idx) => (
                    <div
                      key={`mobile-snap-${item.id}`}
                      className="w-full shrink-0 snap-center flex justify-center items-center"
                    >
                      <div
                        style={{
                          width: dimensions.cardWidth,
                          height: dimensions.cardHeight,
                        }}
                        className="shrink-0"
                      >
                        <PhoneFrame
                          screenImage={item.screenImage}
                          alt={`${idx + 1} of ${totalItems}: ${item.title}`}
                          className="h-full w-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            /* Desktop / Tablet (md+): 5-phone static 3D perspective fan */
            <motion.div
              style={{
                x: phoneX,
                y: phoneY,
                scale: phoneScale,
                willChange: isHeroFeaturesAnimating ? 'transform' : 'auto',
              }}
              className="w-full max-w-[1200px] mx-auto px-6 flex items-center justify-center gap-3 lg:gap-5"
            >
              {carouselItems.map((item, idx) => {
                const isHomeHeroSlot = idx === DEFAULT_CENTER_INDEX;
                const offset = idx - activeIndex;
                const dist = Math.abs(offset);
                const isActive = dist === 0;

                const targetOpacity =
                  activeView === 'hero'
                    ? isHomeHeroSlot
                      ? 1
                      : 0
                    : isActive
                    ? 1
                    : dist === 1
                    ? 0.92
                    : 0.78;

                const targetTransform =
                  activeView === 'hero'
                    ? isHomeHeroSlot
                      ? 'perspective(1100px) rotateY(0deg) scale(1) translateY(0px)'
                      : 'perspective(1100px) rotateY(0deg) scale(0.78) translateY(0px)'
                    : getFanTransform(offset);

                return (
                  <button
                    key={`desktop-fan-${item.id}`}
                    type="button"
                    onClick={() => isFeaturesActive && goToSlide(idx)}
                    tabIndex={isFeaturesActive ? 0 : -1}
                    aria-label={`${idx + 1} of ${totalItems}: ${item.title}`}
                    aria-pressed={isFeaturesActive ? isActive : undefined}
                    style={{
                      width: dimensions.cardWidth,
                      height: dimensions.cardHeight,
                      opacity: targetOpacity,
                      transform: targetTransform,
                      transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
                      zIndex:
                        activeView === 'hero'
                          ? isHomeHeroSlot
                            ? 20
                            : 0
                          : isActive
                          ? 20
                          : dist === 1
                          ? 10
                          : 0,
                    }}
                    className={`relative shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#421d24] rounded-2xl ${
                      activeView === 'hero'
                        ? 'pointer-events-none'
                        : isActive
                        ? 'cursor-default'
                        : 'cursor-pointer hover:opacity-100'
                    }`}
                  >
                    <PhoneFrame
                      screenImage={
                        hasEnteredFeatures || isHomeHeroSlot
                          ? item.screenImage
                          : carouselItems[DEFAULT_CENTER_INDEX].screenImage
                      }
                      alt={item.title}
                      priority={isHomeHeroSlot && activeView === 'hero'}
                      className="h-full w-full"
                    />
                  </button>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* Bottom: Flat White Caption Card (hairline border, no shadow) + 5 Pagination Dots */}
        <motion.div
          style={{
            opacity: controlsOpacity,
            y: controlsY,
            pointerEvents: controlsPointerEvents as unknown as React.CSSProperties['pointerEvents'],
            willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
          }}
          className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 shrink-0 flex flex-col items-start md:items-center select-none"
        >
          <div className="w-full max-w-md bg-[#ffffff] border border-[#e3e3e2] rounded-[16px] px-4 py-3 text-left min-h-[76px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={`caption-${activeIndex}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {activeItem.badge && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#d4c7ff] text-[#421d24]">
                      {activeItem.badge}
                    </span>
                  )}
                  <h3 className="text-sm sm:text-base font-semibold text-[#292827] leading-tight">
                    {activeItem.title}
                  </h3>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#666666] leading-snug line-clamp-2">
                  {activeItem.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-center self-center mt-1">
            {carouselItems.map((item, i) => (
              <button
                key={`dot-${item.id}`}
                type="button"
                onClick={() => isFeaturesActive && goToSlide(i)}
                aria-label={`Go to feature ${i + 1} of ${totalItems}`}
                tabIndex={isFeaturesActive ? 0 : -1}
                className="min-h-[44px] min-w-[28px] px-1.5 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#421d24] rounded-full"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-200 ${
                    i === activeIndex
                      ? 'w-6 bg-[#421d24]'
                      : 'w-2 bg-[#292827]/25 hover:bg-[#292827]/45'
                  }`}
                />
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {dissolveOrigin && (
        <PixelDissolveOverlay
          origin={dissolveOrigin}
          duration={1.35}
          onOpaqueReady={() => onDissolveOpaqueReady?.()}
          onComplete={() => onDissolveComplete?.()}
        />
      )}
    </section>
  );
}
