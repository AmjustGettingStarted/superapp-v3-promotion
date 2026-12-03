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

  // Default: 3 (Center Hero Phone / Home screen)
  const [virtualIndex, setVirtualIndex] = useState<number>(3);

  const carouselItems = content.features.carouselItems;
  const totalItems = carouselItems.length;

  useEffect(() => {
    if (activePage >= 1 && !hasEnteredFeatures) {
      queueMicrotask(() => setHasEnteredFeatures(true));
    }
  }, [activePage, hasEnteredFeatures]);

  // Register reset-to-home callback so returning to Page 0 aligns the carousel center phone
  useEffect(() => {
    registerResetToHome?.(() => {
      setVirtualIndex((prev) => {
        const currentMod = ((prev % totalItems) + totalItems) % totalItems;
        let diff = 3 - currentMod;
        if (diff > totalItems / 2) diff -= totalItems;
        if (diff < -totalItems / 2) diff += totalItems;
        return prev + diff;
      });
    });
  }, [registerResetToHome, totalItems]);

  const [dimensions, setDimensions] = useState({
    cardWidth: 219,
    cardHeight: 460,
    stepX: 280,
    vw: 1200,
    vh: 800,
  });
  const [startDeltaY, setStartDeltaY] = useState(210);

  const updateMeasurements = useCallback(() => {
    if (typeof window === 'undefined') return;
    const vh = window.innerHeight;
    const vw = window.innerWidth;

    let cardHeight = Math.min(540, Math.max(260, Math.round(vh * (vw < 768 ? 0.46 : 0.52))));
    let cardWidth = Math.round(cardHeight * (488 / 1024));

    let step = 280;
    if (vw < 768) {
      const maxMobileWidth = Math.round(vw * 0.56);
      if (cardWidth > maxMobileWidth) {
        cardWidth = maxMobileWidth;
        cardHeight = Math.round(cardWidth * (1024 / 488));
      }
      step = Math.round(vw / 2 + cardWidth * 0.375);
    } else if (vw < 1024) {
      step = Math.min(320, Math.round(vw * 0.38));
    } else {
      const targetStep = Math.round(cardWidth * 1.12);
      const maxStep = Math.floor((vw / 2 - 40 - (cardWidth * 0.8) / 2) / 2);
      step = Math.max(Math.round(cardWidth * 0.8), Math.min(targetStep, maxStep));
    }

    setDimensions({ cardWidth, cardHeight, stepX: step, vw, vh });

    const bottomMargin = vw < 640 ? 18 : 24;
    const targetBottom = vh - bottomMargin;
    const targetCenterY = targetBottom - cardHeight / 2;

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

  const goPrev = useCallback(() => {
    setVirtualIndex((prev) => prev - 1);
  }, []);

  const goNext = useCallback(() => {
    setVirtualIndex((prev) => prev + 1);
  }, []);

  const goToSlide = useCallback(
    (targetIndex: number) => {
      setVirtualIndex((prev) => {
        const currentMod = ((prev % totalItems) + totalItems) % totalItems;
        let diff = targetIndex - currentMod;
        if (diff > totalItems / 2) diff -= totalItems;
        if (diff < -totalItems / 2) diff += totalItems;
        return prev + diff;
      });
    },
    [totalItems]
  );

  // Horizontal arrow keys for carousel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFeaturesActive && !prefersReducedMotion) return;
      if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, isFeaturesActive, prefersReducedMotion]);

  // Horizontal wheel + touch swipe on the carousel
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

  const activeIndex = ((virtualIndex % totalItems) + totalItems) % totalItems;
  const activeItem = carouselItems[activeIndex] || carouselItems[3];
  const isDesktop = dimensions.vw >= 1024;
  const isHeroFeaturesAnimating = isAnimating && activePage <= 1;

  // Reduced-motion fallback: stacked Hero + Features sections with zero crossfades
  if (prefersReducedMotion) {
    const reducedOffsets = isDesktop ? [-2, -1, 0, 1, 2] : [-1, 0, 1];
    return (
      <>
        <section
          id="hero"
          className="relative w-full min-h-[100svh] pb-6 flex flex-col items-center justify-between bg-gradient-to-b from-[#f2ecfc] via-[#f5f3ff] to-[#f6f7fb]"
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
                {/* <p className="mt-3 text-xs text-slate-500 font-medium">
                  {content.hero.trustCopy}
                </p> */}
              </div>
            </div>
          </div>

          <div className="mt-6 w-[180px] sm:w-[215px]">
            <PhoneFrame
              screenImage="/assets/screens/home.png"
              alt={content.hero.headline}
              priority
              isCenter
              className="w-full"
            />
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
            className="relative w-full my-6 flex items-center justify-center gap-4 overflow-hidden"
          >
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous benefit"
              className="w-11 h-11 flex items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm text-slate-800 cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center justify-center gap-4">
              {reducedOffsets.map((offset) => {
                const pos = virtualIndex + offset;
                const itemIndex = ((pos % totalItems) + totalItems) % totalItems;
                const item = carouselItems[itemIndex];
                const isCenter = offset === 0;
                return (
                  <div
                    key={`rm-slot-${pos}`}
                    onClick={() => offset !== 0 && setVirtualIndex((p) => p + offset)}
                    style={{ width: isCenter ? 210 : 165 }}
                    className={isCenter ? 'opacity-100' : 'opacity-55 cursor-pointer hidden sm:block'}
                  >
                    <PhoneFrame screenImage={item.screenImage} alt={item.title} isCenter={isCenter} />
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next benefit"
              className="w-11 h-11 flex items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm text-slate-800 cursor-pointer shrink-0"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="text-center max-w-xl mx-auto">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">{activeItem.title}</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{activeItem.description}</p>
          </div>
        </section>
      </>
    );
  }

  const visibleOffsets = hasEnteredFeatures
    ? isDesktop
      ? [-3, -2, -1, 0, 1, 2, 3]
      : [-2, -1, 0, 1, 2]
    : [0];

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

            {/* <p className="mt-3 text-xs text-slate-500 font-medium">
              {content.hero.trustCopy}
            </p> */}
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

      {/* Layer 4: Features + Benefits Carousel */}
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

        {/* Middle: 3/5-Card Phone Carousel Track */}
        <div
          onWheel={handleCarouselWheel}
          onTouchStart={handleCarouselTouchStart}
          onTouchEnd={handleCarouselTouchEnd}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${content.hero.headline} benefits`}
          className="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-visible pointer-events-auto"
        >
          <motion.div
            style={{ opacity: arrowsOpacity }}
            className={`absolute inset-x-1 sm:inset-x-8 lg:inset-x-12 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none z-40 ${isFeaturesActive ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
          >
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous benefit"
              tabIndex={isFeaturesActive ? 0 : -1}
              className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/95 border border-slate-200/90 shadow-md hover:shadow-lg transition-transform duration-150 pointer-events-auto hover:bg-purple-50 hover:border-purple-300 active:scale-95 text-slate-800 hover:text-purple-700 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next benefit"
              tabIndex={isFeaturesActive ? 0 : -1}
              className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/95 border border-slate-200/90 shadow-md hover:shadow-lg transition-transform duration-150 pointer-events-auto hover:bg-purple-50 hover:border-purple-300 active:scale-95 text-slate-800 hover:text-purple-700 cursor-pointer"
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

          <div className="relative w-full h-full flex items-center justify-center">
            {visibleOffsets.map((offset) => {
              const pos = virtualIndex + offset;
              const itemIndex = ((pos % totalItems) + totalItems) % totalItems;
              const item = carouselItems[itemIndex];
              const isCenterSlot = itemIndex === 3;
              const isCenterCard = offset === 0;
              const isFlank1 = Math.abs(offset) === 1;
              const isFlank2 = Math.abs(offset) === 2;
              const isBuffer = Math.abs(offset) >= (isDesktop ? 3 : 2);

              const targetX = offset * dimensions.stepX;
              const targetScale = isCenterCard
                ? 1.0
                : isFlank1
                  ? isDesktop
                    ? 0.9
                    : 0.88
                  : isFlank2
                    ? 0.8
                    : 0.7;
              const targetOpacity = isBuffer
                ? 0
                : isCenterCard
                  ? 1.0
                  : isFlank1
                    ? isDesktop
                      ? 0.65
                      : 0.55
                    : isDesktop
                      ? 0.35
                      : 0;

              const currentX = activeView === 'hero' ? 0 : targetX;
              const currentScale = activeView === 'hero' ? (isCenterCard ? 1.0 : 0.8) : targetScale;
              const currentOpacity = activeView === 'hero' ? (isCenterCard ? 1.0 : 0) : targetOpacity;

              return (
                <motion.div
                  key={`slot-pos-${pos}`}
                  style={{
                    y: phoneY,
                    willChange: isHeroFeaturesAnimating ? 'transform' : 'auto',
                  }}
                  className="absolute flex items-center justify-center pointer-events-auto"
                >
                  <motion.div
                    onClick={() => {
                      if (!isFeaturesActive) return;
                      if (offset !== 0 && !isBuffer) {
                        setVirtualIndex((prev) => prev + offset);
                      }
                    }}
                    aria-label={`${itemIndex + 1} of ${totalItems}: ${item.title}`}
                    initial={false}
                    animate={{
                      x: currentX,
                      scale: currentScale,
                      opacity: currentOpacity,
                    }}
                    transition={
                      isFeaturesActive
                        ? {
                          type: 'spring',
                          stiffness: 300,
                          damping: 30,
                        }
                        : {
                          duration: 0.8,
                          ease: [0.22, 1, 0.36, 1],
                        }
                    }
                    style={{
                      width: dimensions.cardWidth,
                      height: dimensions.cardHeight,
                      willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
                    }}
                    className={`relative shrink-0 ${isCenterCard
                      ? 'z-30 cursor-default'
                      : isFlank1
                        ? 'z-20 cursor-pointer hover:opacity-85'
                        : isFlank2
                          ? 'z-10 cursor-pointer hover:opacity-60'
                          : 'z-0 pointer-events-none'
                      }`}
                  >
                    <PhoneFrame
                      screenImage={item.screenImage}
                      alt={item.title}
                      priority={isCenterSlot && activeView === 'hero'}
                      isCenter={isCenterCard}
                      className="h-full w-full"
                    />
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom: Benefit Caption & Pagination Dots */}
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
                  className={`block h-1.5 sm:h-2 rounded-full transition-all duration-200 ${i === activeIndex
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
