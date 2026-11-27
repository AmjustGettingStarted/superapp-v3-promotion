'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  useMotionValueEvent,
  AnimatePresence,
} from 'motion/react';
import { ArrowDown, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { PhoneFrame } from './PhoneFrame';
import { siteConfig } from '@/config/site';

interface HeroTransitionStageProps {
  onHeaderVisibilityChange?: (visible: boolean) => void;
}

export function HeroTransitionStage({ onHeaderVisibilityChange }: HeroTransitionStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerSlotRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Active item index (0..6), defaults to 3 (Hero Phone / Home)
  const [activeIndex, setActiveIndex] = useState<number>(3);
  const [isTransitionComplete, setIsTransitionComplete] = useState<boolean>(false);

  const totalItems = siteConfig.carouselItems.length;

  // Responsive card dimensions & deterministic delta calculation
  const [dimensions, setDimensions] = useState({
    cardWidth: 219,
    cardHeight: 460,
    stepX: 280,
  });
  const [startDeltaY, setStartDeltaY] = useState(240);

  const updateMeasurements = useCallback(() => {
    if (typeof window === 'undefined') return;
    const vh = window.innerHeight;
    const vw = window.innerWidth;

    const cardHeight = Math.min(460, Math.max(280, Math.round(vh * 0.44)));
    const cardWidth = Math.round(cardHeight * (488 / 1024));

    let step = 280;
    if (vw < 640) step = Math.min(210, Math.round(vw * 0.52));
    else if (vw < 1024) step = 250;

    setDimensions({ cardWidth, cardHeight, stepX: step });

    // Target bottom in hero view: 20px on mobile, 28px on desktop/laptop
    const bottomMargin = vw < 640 ? 20 : 28;
    const targetBottom = vh - bottomMargin;
    const targetCenterY = targetBottom - cardHeight / 2;

    // Slot center in Features view:
    let slotCenterY = vh * 0.51;
    if (centerSlotRef.current) {
      const rect = centerSlotRef.current.getBoundingClientRect();
      if (rect.height > 0) {
        slotCenterY = rect.top + rect.height / 2;
      }
    }

    const calculatedDeltaY = Math.round(targetCenterY - slotCenterY);
    setStartDeltaY(calculatedDeltaY);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      updateMeasurements();
    });
    window.addEventListener('resize', updateMeasurements);

    let observer: ResizeObserver | null = null;
    if (centerSlotRef.current && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => updateMeasurements());
      observer.observe(centerSlotRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateMeasurements);
      if (observer) observer.disconnect();
    };
  }, [updateMeasurements]);

  // Scroll progress through pinned stage (height = 250svh, distance = 150svh)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Track header visibility (≥ 0.52 threshold as white sheet arrives) and interactive settled state (≥ 0.80)
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const isHeaderActive = latest >= 0.52;
    if (onHeaderVisibilityChange) {
      onHeaderVisibilityChange(isHeaderActive);
    }
    setIsTransitionComplete(latest >= 0.80);
    // When scrolling back up into hero, reset active card to continuous Home Phone (index 3)
    if (latest < 0.78 && activeIndex !== 3) {
      setActiveIndex(3);
    }
  });

  // --- Scroll Scrub Interpolations ---
  // 1. Hero copy fades out & moves up gently (0.08 - 0.38)
  const heroOpacity = useTransform(scrollYProgress, [0.08, 0.38], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0.08, 0.38], [0, -35]);
  const heroPointerEvents = useTransform(scrollYProgress, (v) => (v > 0.2 ? 'none' : 'auto'));

  // 2. White sheet rises from bottom to cover the entire stage (0.10 - 0.55)
  const sheetY = useTransform(scrollYProgress, [0.10, 0.55], ['100%', '0%']);

  // 3. Continuous Center Phone glides from hero delta position at bottom to 0 in slot (0.10 - 0.55)
  const phoneY = useTransform(scrollYProgress, (v) => {
    if (v <= 0.10) return startDeltaY;
    if (v >= 0.55) return 0;
    const progress = (v - 0.10) / (0.55 - 0.10);
    const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    return Math.round(startDeltaY * (1 - eased));
  });

  // 4. Features heading fades in (0.45 - 0.70)
  const featuresHeaderOpacity = useTransform(scrollYProgress, [0.45, 0.70], [0, 1]);
  const featuresHeaderY = useTransform(scrollYProgress, [0.45, 0.70], [24, 0]);

  // 5. Side previews entrance (fade in from 0 to 1 between 0.50 and 0.78)
  const sidePreviewsOpacity = useTransform(scrollYProgress, [0.50, 0.78], [0, 1]);

  // 6. Active item details and dots fade in (0.65 - 0.80)
  const controlsOpacity = useTransform(scrollYProgress, [0.65, 0.80], [0, 1]);
  const controlsPointerEvents = useTransform(scrollYProgress, (v) => (v >= 0.75 ? 'auto' : 'none'));

  // True Infinite Looping Carousel Navigation Handlers
  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalItems) % totalItems);
  }, [totalItems]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalItems);
  }, [totalItems]);

  // Keyboard navigation when section settled
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isTransitionComplete) return;
      if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTransitionComplete, goPrev, goNext]);

  // Horizontal wheel / trackpad gesture
  const handleWheel = (e: React.WheelEvent) => {
    if (!isTransitionComplete) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 25) {
      if (e.deltaX > 0) goNext();
      else goPrev();
    }
  };

  // Helper function to calculate relative cyclic offset (-3..+3)
  const getCardDiff = (index: number, active: number, total: number) => {
    let diff = index - active;
    if (diff > total / 2) {
      diff -= total;
    } else if (diff < -total / 2) {
      diff += total;
    }
    return diff;
  };

  const activeItem = siteConfig.carouselItems[activeIndex] || siteConfig.carouselItems[3];

  const handleScrollToDownload = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById('store-download');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[250svh] bg-[#f6f7fb]"
      aria-label="Kalyani Motors App Features"
    >
      {/* Pinned 100svh Inner Stage */}
      <div className="sticky top-0 w-full h-[100svh] overflow-visible flex flex-col items-center justify-between bg-[#f6f7fb]">
        {/* Layer 1: Hero Background with uploaded car lineup image */}
        <div className="absolute inset-0 z-0 pointer-events-none select-none">
          <Image
            src="/assets/hero-bg.jpg"
            alt="Kalyani Motors Maruti Suzuki Lineup"
            fill
            priority
            className="object-cover object-[center_30%]"
          />
          {/* Subtle gradient overlay: dark at very top for text legibility, clear over cars */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/35" />
        </div>

        {/* Layer 2: Hero Content (Headline, Description, CTA) placed above the hero image */}
        <motion.div
          style={
            prefersReducedMotion
              ? { opacity: 1, y: 0 }
              : {
                opacity: heroOpacity,
                y: heroY,
                pointerEvents: heroPointerEvents as unknown as React.CSSProperties['pointerEvents'],
              }
          }
          className="absolute top-[2.5svh] sm:top-[3.5svh] z-20 w-full max-w-4xl px-4 sm:px-6 text-center flex flex-col items-center pointer-events-auto"
        >
          {/* Headline */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight max-w-xl drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)]">
            Drive Your World With Ease.
          </h1>

          {/* 2-line Description */}
          <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-slate-100 max-w-md font-medium leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            All-in-one automotive access for Arena, Nexa &amp; TrueValue. Explore cars, book services, and manage your vehicle on the go.
          </p>

          {/* CTA Button */}
          <div className="mt-2.5 sm:mt-3 flex items-center justify-center">
            <a
              href="#store-download"
              onClick={handleScrollToDownload}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-600 rounded-full shadow-xl shadow-black/50 hover:scale-105 active:scale-95 transition-all duration-200 border border-purple-400/40"
            >
              <span>Download the app</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </a>
          </div>

          {/* Scroll Prompt */}
          <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-200 font-medium drop-shadow-md">
            <span>Scroll to explore features</span>
            <ChevronDown className="w-3 h-3 text-purple-300 animate-pulse" />
          </div>
        </motion.div>

        {/* Layer 3: Rising White Sheet */}
        {/* Rises to cover 100% of the stage */}
        <motion.div
          style={
            prefersReducedMotion
              ? { y: '0%' }
              : { y: sheetY }
          }
          className="absolute inset-0 z-10 w-full h-[100svh] bg-[#f6f7fb] rounded-t-[28px] sm:rounded-t-[44px] border-t border-slate-200/90 shadow-[0_-20px_50px_rgba(0,0,0,0.12)]"
        />

        {/* Layer 4: Features Final Layout (Generous top padding so heading is never covered) */}
        <div className="relative z-30 w-full h-full flex flex-col justify-between pt-24 sm:pt-28 md:pt-32 pb-4 sm:pb-6 px-3 sm:px-6 pointer-events-none">
          {/* Top: Features Heading (Reserved space, never overlapped) */}
          <motion.div
            style={
              prefersReducedMotion
                ? { opacity: 1, y: 0 }
                : {
                  opacity: featuresHeaderOpacity,
                  y: featuresHeaderY,
                }
            }
            className="w-full max-w-2xl mx-auto text-center select-none shrink-0 h-16 sm:h-20 flex flex-col justify-center"
          >
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-purple-700">
              Kalyani Motors App
            </span>
            <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight mt-0.5">
              Unlock Your Dream Ride
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-1 max-w-md mx-auto">
              Sleek navigation and powerful tools to manage your car with total ease.
            </p>
          </motion.div>

          {/* Middle: 3-Card Visible Infinite Loop Carousel Viewport */}
          <div
            onWheel={handleWheel}
            role="region"
            aria-roledescription="carousel"
            aria-label="Kalyani Motors App Features Carousel"
            className="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-visible pointer-events-auto"
          >
            {/* Left & Right Infinite Loop Arrow Navigation Buttons */}
            {isTransitionComplete && (
              <div className="absolute inset-x-2 sm:inset-x-8 lg:inset-x-12 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none z-40">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous feature (wraps infinitely)"
                  className="p-3 sm:p-3.5 rounded-full bg-white/95 border border-slate-200/90 shadow-lg hover:shadow-xl transition-all duration-200 pointer-events-auto hover:bg-purple-50 hover:border-purple-300 hover:scale-110 active:scale-95 text-slate-800 hover:text-purple-700 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next feature (wraps infinitely)"
                  className="p-3 sm:p-3.5 rounded-full bg-white/95 border border-slate-200/90 shadow-lg hover:shadow-xl transition-all duration-200 pointer-events-auto hover:bg-purple-50 hover:border-purple-300 hover:scale-110 active:scale-95 text-slate-800 hover:text-purple-700 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            )}

            {/* Static Slot Measurement Anchor (pure untransformed center target) */}
            <div
              ref={centerSlotRef}
              style={{
                width: dimensions.cardWidth,
                height: dimensions.cardHeight,
              }}
              className="absolute pointer-events-none opacity-0 -z-50"
            />

            {/* 3-Card Carousel Track Container */}
            <div className="relative w-full h-full flex items-center justify-center">
              {siteConfig.carouselItems.map((item, index) => {
                const isCenterSlot = index === 3;
                const diff = getCardDiff(index, activeIndex, totalItems);
                const isVisible = Math.abs(diff) <= 1;
                const isLeftPreview = diff === -1;
                const isRightPreview = diff === 1;
                const isActive = diff === 0;

                // RULE: Only mount visible slides (diff: -1, 0, 1).
                // Slides 0, 1, 5, 6 NEVER enter the DOM, completely preventing the 7-slide flash.
                if (!isVisible) {
                  return null;
                }

                // Outer Wrapper Motion Values:
                // - Center phone (index 3): smoothly glides Y from deltaY to 0
                // - Side preview phones: smoothly fade in during scroll entrance
                const wrapperStyle = isCenterSlot
                  ? { y: phoneY }
                  : { opacity: sidePreviewsOpacity };

                return (
                  <motion.div
                    key={`slot-${item.id}`}
                    style={wrapperStyle}
                    className="absolute flex items-center justify-center will-change-transform pointer-events-auto"
                  >
                    {/* Inner Card: permanently driven by animate spring without prop toggling */}
                    <motion.div
                      initial={false}
                      onClick={() => {
                        if (!isTransitionComplete) return;
                        if (isLeftPreview) goPrev();
                        else if (isRightPreview) goNext();
                      }}
                      aria-label={`${index + 1} of 7: ${item.title}`}
                      animate={{
                        x: diff * dimensions.stepX,
                        scale: isActive ? 1.0 : 0.84,
                        opacity: isActive ? 1.0 : 0.45,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 300,
                        damping: 30,
                      }}
                      style={{
                        width: dimensions.cardWidth,
                        height: dimensions.cardHeight,
                      }}
                      className={`relative shrink-0 will-change-transform ${
                        isActive
                          ? 'z-30 cursor-default'
                          : 'z-20 cursor-pointer hover:opacity-75'
                      }`}
                    >
                      <PhoneFrame
                        screenImage={item.screenImage}
                        alt={item.title}
                        priority={isCenterSlot}
                        className="h-full w-full"
                      />
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Bottom: Active Item Details & 7 Dots (Reserved space) */}
          <motion.div
            style={
              prefersReducedMotion
                ? { opacity: 1, pointerEvents: 'auto' }
                : {
                  opacity: controlsOpacity,
                  pointerEvents: controlsPointerEvents as unknown as React.CSSProperties['pointerEvents'],
                }
            }
            className="w-full shrink-0 flex flex-col items-center select-none h-16 sm:h-20 justify-center"
          >
            {/* Title & 1-line Description with cross-fade */}
            <div className="h-10 flex flex-col items-center justify-center text-center px-4 max-w-xl mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`caption-${activeIndex}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-center"
                >
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs sm:text-base font-bold text-slate-900 leading-tight">
                      {activeItem.title}
                    </h3>
                    {activeItem.badge && (
                      <span className="text-[8px] sm:text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                        {activeItem.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5 line-clamp-1 max-w-md">
                    {activeItem.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* 7 Dot Indicators */}
            <div className="flex items-center justify-center gap-1.5 mt-1.5">
              {siteConfig.carouselItems.map((_, i) => (
                <button
                  key={`dot-${i}`}
                  type="button"
                  onClick={() => isTransitionComplete && setActiveIndex(i)}
                  aria-label={`Go to slide ${i + 1} of 7`}
                  className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${i === activeIndex
                    ? 'w-5 sm:w-6 bg-purple-700'
                    : 'w-1.5 sm:w-2 bg-slate-300 hover:bg-slate-400'
                    }`}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
