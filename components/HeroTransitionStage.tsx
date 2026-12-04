'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  motion,
  useTransform,
  AnimatePresence,
  type MotionValue,
} from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PhoneFrame } from './PhoneFrame';
import { TopBar } from './TopBar';
import { content } from '@/lib/siteConfig';
import { triggerDownloadPopover } from '@/lib/downloadTrigger';

const MIN_INDEX = 0; // img1.png
const DEFAULT_CENTER_INDEX = 2; // img3.png (center of 5-phone fan)
const MAX_INDEX = 4; // img5.png

function HeroAppleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.67-.82 1.13-1.96.99-3.12-1.01.05-2.24.69-2.94 1.51-.62.72-1.16 1.88-1.02 3 .01 0 .07.01.12.01 1.05 0 2.18-.58 2.85-1.4z" />
    </svg>
  );
}

function HeroPlayIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3.61 1.814 13.793 12 3.61 22.186A2.25 2.25 0 0 1 3 20.625V3.375c0-.621.252-1.217.61-1.561Zm1.34-.234 12.23 6.945L14.5 11.2 4.95 1.58Zm12.93 7.342 3.12 1.773c1.08.613 1.08 1.809 0 2.422l-3.12 1.773-2.67-2.694 2.67-3.274ZM4.95 22.42 14.5 12.8l2.68 2.675-12.23 6.945Z" />
    </svg>
  );
}

interface HeroTransitionStageProps {
  stageProgress: MotionValue<number>;
  activePage: number;
  isAnimating: boolean;
  prefersReducedMotion: boolean;
  registerResetToHome?: (fn: () => void) => void;
}

export function HeroTransitionStage({
  stageProgress,
  activePage,
  isAnimating,
  prefersReducedMotion,
  registerResetToHome,
}: HeroTransitionStageProps) {
  const centerSlotRef = useRef<HTMLDivElement>(null);

  const activeView: 'hero' | 'features' = activePage === 0 ? 'hero' : 'features';
  const isFeaturesActive = activePage === 1 && !isAnimating;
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

  const [dimensions, setDimensions] = useState({
    cardWidth: 196,
    cardHeight: 442,
    vw: 1200,
    vh: 800,
  });
  const [startDeltaY, setStartDeltaY] = useState(210);

  const updateMeasurements = useCallback(() => {
    if (typeof window === 'undefined') return;
    const vh = window.innerHeight;
    const vw = window.innerWidth;

    let cardHeight: number;
    let cardWidth: number;

    if (vw < 768) {
      cardHeight = Math.min(460, Math.max(260, Math.round(vh * 0.48)));
      cardWidth = Math.round(cardHeight * (928 / 2092));
      const maxMobileWidth = Math.round(vw * 0.54);
      if (cardWidth > maxMobileWidth) {
        cardWidth = maxMobileWidth;
        cardHeight = Math.round(cardWidth * (2092 / 928));
      }
    } else {
      // Fit all 5 phones side-by-side inside max-w-6xl cleanly across md (768+) and lg+
      const gapTotal = vw >= 1024 ? 96 : 64;
      const maxRowWidth = Math.min(vw - 96, 1152) - gapTotal;
      const maxCardWidth = Math.floor(maxRowWidth / 5);
      cardHeight = Math.min(460, Math.max(240, Math.round(vh * 0.5)));
      cardWidth = Math.round(cardHeight * (928 / 2092));
      if (cardWidth > maxCardWidth) {
        cardWidth = maxCardWidth;
        cardHeight = Math.round(cardWidth * (2092 / 928));
      }
    }

    setDimensions({ cardWidth, cardHeight, vw, vh });

    let targetCenterY: number;
    if (vw < 768) {
      // Keep compact ~32px gap below Hero trust line so phone sits cleanly above the fold
      const maxHeroTop = vh - cardHeight - 24;
      const desiredHeroTop = Math.min(maxHeroTop, 304);
      targetCenterY = Math.max(desiredHeroTop, 276) + cardHeight / 2;
    } else {
      const targetBottom = vh - 24;
      targetCenterY = targetBottom - cardHeight / 2;
    }

    let slotY = vh * 0.53;
    if (centerSlotRef.current) {
      const rect = centerSlotRef.current.getBoundingClientRect();
      if (rect.height > 0) {
        slotY = rect.top + rect.height / 2;
      }
    }

    setStartDeltaY(Math.round(targetCenterY - slotY));
  }, []);

  useEffect(() => {
    queueMicrotask(updateMeasurements);

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateMeasurements, 100);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeTimer) clearTimeout(resizeTimer);
    };
  }, [updateMeasurements]);

  // Clamp stageProgress to [0, 1] so Hero <-> Features retains its exact reference choreography
  const heroProgress = useTransform(stageProgress, (v) => Math.max(0, Math.min(1, v)));

  const heroBgScale = useTransform(heroProgress, [0, 1], [1, 1.04]);
  const heroBgOpacity = useTransform(heroProgress, [0, 0.7], [1, 0]);

  const heroContentY = useTransform(heroProgress, [0, 0.55], [0, -28]);
  const heroContentOpacity = useTransform(heroProgress, [0, 0.45], [1, 0]);
  const heroPointerEvents = useTransform(heroProgress, (v) => (v > 0.1 ? 'none' : 'auto'));

  const backdropScale = useTransform(heroProgress, [0, 1], [0.9, 1]);
  const backdropY = useTransform(heroProgress, [0, 1], [startDeltaY * 0.25, 0]);
  const backdropOpacity = useTransform(heroProgress, [0, 0.35], [0, 1]);

  const phoneY = useTransform(heroProgress, [0, 1], [startDeltaY, 0]);

  const featuresHeaderY = useTransform(heroProgress, [0.25, 0.85], [20, 0]);
  const featuresHeaderOpacity = useTransform(heroProgress, [0.25, 0.85], [0, 1]);

  const controlsY = useTransform(heroProgress, [0.35, 0.9], [16, 0]);
  const controlsOpacity = useTransform(heroProgress, [0.35, 0.9], [0, 1]);
  const controlsPointerEvents = useTransform(heroProgress, (v) => (v >= 0.9 ? 'auto' : 'none'));

  const arrowsOpacity = useTransform(heroProgress, [0.35, 0.9], [0, 1]);

  const canGoPrev = activeIndex > MIN_INDEX;
  const canGoNext = activeIndex < MAX_INDEX;

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => Math.max(MIN_INDEX, prev - 1));
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => Math.min(MAX_INDEX, prev + 1));
  }, []);

  const goToSlide = useCallback((targetIndex: number) => {
    setActiveIndex(Math.max(MIN_INDEX, Math.min(MAX_INDEX, targetIndex)));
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

  // Horizontal wheel + touch swipe (bounded 0..4)
  const carouselTouchXRef = useRef<number | null>(null);

  const handleCarouselWheel = (e: React.WheelEvent) => {
    if (!isFeaturesActive && !prefersReducedMotion) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 25) {
      if (e.deltaX > 0) goNext();
      else goPrev();
    }
  };

  const handleCarouselTouchStart = (e: React.TouchEvent) => {
    if ((!isFeaturesActive && !prefersReducedMotion) || e.touches.length === 0) return;
    carouselTouchXRef.current = e.touches[0].clientX;
  };

  const handleCarouselTouchEnd = (e: React.TouchEvent) => {
    if (
      (!isFeaturesActive && !prefersReducedMotion) ||
      carouselTouchXRef.current === null ||
      e.changedTouches.length === 0
    ) {
      return;
    }
    const deltaX = carouselTouchXRef.current - e.changedTouches[0].clientX;
    carouselTouchXRef.current = null;
    if (Math.abs(deltaX) > 40) {
      if (deltaX > 0) goNext();
      else goPrev();
    }
  };

  const activeItem = carouselItems[activeIndex] || carouselItems[DEFAULT_CENTER_INDEX];
  const isMdUp = dimensions.vw >= 768;
  const isHeroFeaturesAnimating = isAnimating && activePage <= 1;

  // Reduced-motion fallback: stacked Hero + 5-phone desktop fan / single mobile phone
  if (prefersReducedMotion) {
    return (
      <>
        <section
          id="hero"
          className="relative w-full min-h-[100svh] pb-6 flex flex-col items-center justify-start md:justify-between bg-gradient-to-b from-[#f2ecfc] via-[#f5f3ff] to-[#f6f7fb]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#f6f7fb] via-[#f6f7fb]/65 to-transparent"
          />
          <div className="w-full flex flex-col items-center">
            <TopBar />

            <div className="max-w-2xl mx-auto px-5 sm:px-6 pt-3 sm:pt-6 text-center flex flex-col items-center">
              <h1 className="text-[28px] sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] max-w-xl">
                {content.hero.headline}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-md font-medium leading-snug">
                {content.hero.supportingLine}
              </p>
              <div className="mt-4 flex flex-col items-center">
                <button
                  id="hero-get-app-cta"
                  type="button"
                  onClick={triggerDownloadPopover}
                  className="inline-flex items-center justify-center gap-2.5 px-6 min-h-[44px] text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-full shadow-md shadow-purple-900/15 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 text-purple-100">
                    <HeroAppleIcon className="w-4 h-4 -mt-0.5" />
                    <HeroPlayIcon className="w-3.5 h-3.5" />
                  </span>
                  <span>{content.hero.ctaLabel}</span>
                </button>
                <p className="mt-3 text-xs text-slate-500 font-medium">
                  {content.hero.trustCopy}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 w-full flex justify-center mx-auto">
            <div className="w-[186px] sm:w-[215px]">
              <PhoneFrame
                screenImage="/assets/screens/img3.png"
                alt={content.hero.headline}
                priority
                isCenter
                className="w-full"
              />
            </div>
          </div>
        </section>

        <section
          id="features"
          className="relative w-full min-h-[100svh] py-8 sm:py-12 bg-[#f6f7fb] flex flex-col justify-between px-4 sm:px-6"
        >
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-[11px] font-bold uppercase tracking-widest text-purple-700">
              {content.features.eyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight mt-0.5">
              {content.features.heading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-md mx-auto">
              {content.features.subheading}
            </p>
          </div>

          <div
            onWheel={handleCarouselWheel}
            onTouchStart={handleCarouselTouchStart}
            onTouchEnd={handleCarouselTouchEnd}
            className="relative w-full my-6 flex items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={goPrev}
              disabled={!canGoPrev}
              aria-label="Previous benefit"
              className={`w-11 h-11 flex items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm text-slate-800 shrink-0 ${
                canGoPrev ? 'cursor-pointer' : 'opacity-40 pointer-events-none'
              }`}
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="max-w-6xl mx-auto flex items-center justify-center gap-4 lg:gap-6">
              {carouselItems.map((item, idx) => {
                const dist = Math.abs(idx - activeIndex);
                const isActive = dist === 0;
                const stateClasses = isActive
                  ? 'scale-100 opacity-100 z-20 drop-shadow-2xl -translate-y-2'
                  : dist === 1
                  ? 'hidden md:block scale-90 opacity-90 z-10 cursor-pointer hover:opacity-100'
                  : 'hidden md:block scale-80 opacity-75 z-0 cursor-pointer hover:opacity-95';

                return (
                  <button
                    key={`rm-fan-${item.id}`}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`${idx + 1} of ${totalItems}: ${item.title}`}
                    style={{ width: dimensions.cardWidth }}
                    className={`shrink-0 ${stateClasses}`}
                  >
                    <PhoneFrame screenImage={item.screenImage} alt={item.title} isCenter={isActive} />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNext}
              disabled={!canGoNext}
              aria-label="Next benefit"
              className={`w-11 h-11 flex items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm text-slate-800 shrink-0 ${
                canGoNext ? 'cursor-pointer' : 'opacity-40 pointer-events-none'
              }`}
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="text-center max-w-xl mx-auto">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">{activeItem.title}</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{activeItem.description}</p>
            <div className="flex items-center justify-center mt-2">
              {carouselItems.map((item, i) => (
                <button
                  key={`rm-dot-${item.id}`}
                  type="button"
                  onClick={() => goToSlide(i)}
                  aria-label={`Go to benefit ${i + 1} of ${totalItems}`}
                  className="min-h-[44px] px-1.5 flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`block h-1.5 sm:h-2 rounded-full ${
                      i === activeIndex ? 'w-5 sm:w-6 bg-purple-700' : 'w-1.5 sm:w-2 bg-slate-300'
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
      id="hero"
      className="relative w-full h-[100svh] min-h-[100svh] overflow-hidden bg-[#f6f7fb] select-none"
      aria-label={content.hero.headline}
    >
      {/* Layer 1: Lightweight Hero Background blending smoothly into #f6f7fb */}
      <motion.div
        style={{
          scale: heroBgScale,
          opacity: heroBgOpacity,
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden bg-gradient-to-b from-[#f2ecfc] via-[#f5f3ff] to-[#f6f7fb]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(ellipse_at_50%_72%,rgba(126,34,206,0.10),transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#f6f7fb] via-[#f6f7fb]/70 to-transparent"
        />
      </motion.div>

      {/* Layer 2: Non-Sticky Hero Header + Hero Content */}
      <motion.div
        style={{
          opacity: heroContentOpacity,
          y: heroContentY,
          pointerEvents: heroPointerEvents as unknown as React.CSSProperties['pointerEvents'],
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        aria-hidden={activeView !== 'hero'}
        inert={activeView !== 'hero' ? true : undefined}
        className="absolute inset-x-0 top-0 z-20 w-full flex flex-col items-center"
      >
        <TopBar />

        <div className="w-full max-w-2xl mx-auto px-5 sm:px-6 pt-2 sm:pt-4 text-center flex flex-col items-center">
          <h1 className="text-[28px] sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] max-w-xl">
            {content.hero.headline}
          </h1>

          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-slate-600 max-w-md font-medium leading-snug">
            {content.hero.supportingLine}
          </p>

          <div className="mt-4 flex flex-col items-center">
            <button
              id="hero-get-app-cta"
              type="button"
              onClick={triggerDownloadPopover}
              className="inline-flex items-center justify-center gap-2.5 px-6 min-h-[44px] text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-full shadow-md shadow-purple-900/15 active:scale-[0.98] transition-transform duration-150 cursor-pointer pointer-events-auto"
            >
              <span className="inline-flex items-center gap-1.5 text-purple-100">
                <HeroAppleIcon className="w-4 h-4 -mt-0.5" />
                <HeroPlayIcon className="w-3.5 h-3.5" />
              </span>
              <span>{content.hero.ctaLabel}</span>
            </button>

            <p className="mt-3 text-xs text-slate-500 font-medium">
              {content.hero.trustCopy}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Layer 3: Expanding Features Surface (transform + opacity only) */}
      <motion.div
        style={{
          scale: backdropScale,
          y: backdropY,
          opacity: backdropOpacity,
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        className="absolute inset-0 bg-[#f6f7fb] pointer-events-none z-10 origin-center"
      />

      {/* Layer 4: 5-Phone Desktop Fan / Active Mobile Phone */}
      <div
        id="features"
        aria-hidden={activeView !== 'features'}
        inert={activeView !== 'features' ? true : undefined}
        className="relative z-30 w-full h-full flex flex-col justify-between pt-6 sm:pt-10 pb-3 sm:pb-4 px-3 sm:px-6 pointer-events-none"
      >
        {/* Top: Section Heading */}
        <motion.div
          style={{
            opacity: featuresHeaderOpacity,
            y: featuresHeaderY,
            willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
          }}
          className="w-full max-w-2xl mx-auto text-center select-none shrink-0 flex flex-col justify-center px-3"
        >
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-purple-700">
            {content.features.eyebrow}
          </span>
          <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight mt-0.5 leading-tight">
            {content.features.heading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 sm:mt-1 max-w-md mx-auto leading-snug">
            {content.features.subheading}
          </p>
        </motion.div>

        {/* Middle: 5-Phone Desktop Showcase Fan / Single Active Mobile Phone */}
        <div
          onWheel={handleCarouselWheel}
          onTouchStart={handleCarouselTouchStart}
          onTouchEnd={handleCarouselTouchEnd}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${content.hero.headline} benefits`}
          className="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-visible pointer-events-auto"
        >
          {/* Left & Right Bounded Arrow Controls */}
          <motion.div
            style={{ opacity: arrowsOpacity }}
            className={`absolute inset-x-1 sm:inset-x-4 lg:inset-x-8 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none z-40 ${
              isFeaturesActive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <button
              type="button"
              onClick={goPrev}
              disabled={!canGoPrev}
              aria-label="Previous benefit"
              tabIndex={isFeaturesActive && canGoPrev ? 0 : -1}
              className={`w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/95 border border-slate-200/90 shadow-md transition-all duration-150 text-slate-800 ${
                canGoPrev
                  ? 'pointer-events-auto hover:shadow-lg hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 active:scale-95 cursor-pointer'
                  : 'opacity-40 pointer-events-none'
              }`}
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={!canGoNext}
              aria-label="Next benefit"
              tabIndex={isFeaturesActive && canGoNext ? 0 : -1}
              className={`w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/95 border border-slate-200/90 shadow-md transition-all duration-150 text-slate-800 ${
                canGoNext
                  ? 'pointer-events-auto hover:shadow-lg hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 active:scale-95 cursor-pointer'
                  : 'opacity-40 pointer-events-none'
              }`}
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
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

          {/* Mobile (< md): Only the active phone is shown, strictly centered */}
          {!isMdUp ? (
            <motion.div
              style={{
                y: phoneY,
                willChange: isHeroFeaturesAnimating ? 'transform' : 'auto',
              }}
              className="relative w-full flex justify-center mx-auto"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`mobile-phone-${activeView === 'hero' ? DEFAULT_CENTER_INDEX : activeIndex}`}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    width: dimensions.cardWidth,
                    height: dimensions.cardHeight,
                  }}
                  className="shrink-0 mx-auto"
                >
                  <PhoneFrame
                    screenImage={
                      activeView === 'hero'
                        ? carouselItems[DEFAULT_CENTER_INDEX].screenImage
                        : activeItem.screenImage
                    }
                    alt={activeView === 'hero' ? content.hero.headline : activeItem.title}
                    priority={activeView === 'hero'}
                    isCenter
                    className="h-full w-full"
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          ) : (
            /* Desktop / Tablet (md+): Symmetric 5-phone showcase fan in exact order img1..img5 */
            <motion.div
              style={{
                y: phoneY,
                willChange: isHeroFeaturesAnimating ? 'transform' : 'auto',
              }}
              className="w-full max-w-6xl mx-auto flex items-center justify-center gap-4 lg:gap-6"
            >
              {carouselItems.map((item, idx) => {
                const isHomeHeroSlot = idx === DEFAULT_CENTER_INDEX;
                const dist = Math.abs(idx - activeIndex);
                const isActive = dist === 0;

                // In Hero view, only img3 is visible (gliding into center); outer phones fade in smoothly on Features
                const targetOpacity =
                  activeView === 'hero'
                    ? isHomeHeroSlot
                      ? 1
                      : 0
                    : isActive
                    ? 1
                    : dist === 1
                    ? 0.9
                    : 0.75;

                const targetScale =
                  activeView === 'hero'
                    ? isHomeHeroSlot
                      ? 1
                      : 0.78
                    : isActive
                    ? 1
                    : dist === 1
                    ? 0.9
                    : 0.8;

                const targetY = activeView === 'features' && isActive ? -8 : 0;

                return (
                  <motion.button
                    key={`desktop-fan-${item.id}`}
                    type="button"
                    onClick={() => isFeaturesActive && goToSlide(idx)}
                    tabIndex={isFeaturesActive ? 0 : -1}
                    aria-label={`${idx + 1} of ${totalItems}: ${item.title}`}
                    aria-pressed={isFeaturesActive ? isActive : undefined}
                    initial={false}
                    animate={{
                      opacity: targetOpacity,
                      scale: targetScale,
                      y: targetY,
                    }}
                    transition={
                      isFeaturesActive
                        ? { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
                        : { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
                    }
                    style={{
                      width: dimensions.cardWidth,
                      height: dimensions.cardHeight,
                      willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
                    }}
                    className={`relative shrink-0 transition-shadow duration-300 ${
                      activeView === 'hero'
                        ? isHomeHeroSlot
                          ? 'z-20 pointer-events-none'
                          : 'z-0 pointer-events-none'
                        : isActive
                        ? 'z-20 drop-shadow-2xl cursor-default'
                        : dist === 1
                        ? 'z-10 cursor-pointer hover:opacity-100'
                        : 'z-0 cursor-pointer hover:opacity-95'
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
                      isCenter={isActive}
                      className="h-full w-full"
                    />
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* Bottom: Benefit Caption & All 5 Pagination Dots */}
        <motion.div
          style={{
            opacity: controlsOpacity,
            y: controlsY,
            pointerEvents: controlsPointerEvents as unknown as React.CSSProperties['pointerEvents'],
            willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
          }}
          className="w-full shrink-0 flex flex-col items-center select-none justify-center"
        >
          <div className="min-h-[48px] flex flex-col items-center justify-center text-center px-4 max-w-xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={`caption-${activeIndex}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex flex-col items-center"
              >
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                    {activeItem.title}
                  </h3>
                  {activeItem.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                      {activeItem.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5 line-clamp-1 max-w-md">
                  {activeItem.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-center">
            {carouselItems.map((item, i) => (
              <button
                key={`dot-${item.id}`}
                type="button"
                onClick={() => isFeaturesActive && goToSlide(i)}
                aria-label={`Go to benefit ${i + 1} of ${totalItems}`}
                tabIndex={isFeaturesActive ? 0 : -1}
                className="min-h-[44px] px-1.5 flex items-center justify-center cursor-pointer"
              >
                <span
                  className={`block h-1.5 sm:h-2 rounded-full transition-all duration-200 ${
                    i === activeIndex
                      ? 'w-5 sm:w-6 bg-purple-700'
                      : 'w-1.5 sm:w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
