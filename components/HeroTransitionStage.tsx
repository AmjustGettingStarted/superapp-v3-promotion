'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
  AnimatePresence,
} from 'motion/react';
import { ChevronDown, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { PhoneFrame } from './PhoneFrame';
import { TopBar } from './TopBar';
import { content } from '@/lib/siteConfig';
import { triggerDownloadPopover } from '@/lib/downloadTrigger';

export function HeroTransitionStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerSlotRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeView, setActiveView] = useState<'hero' | 'features'>('hero');
  const activeViewRef = useRef<'hero' | 'features'>('hero');
  const [hasEnteredFeatures, setHasEnteredFeatures] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(false);

  // Default: 3 (Center Hero Phone / Home screen)
  const [virtualIndex, setVirtualIndex] = useState<number>(3);
  const [isTransitionComplete, setIsTransitionComplete] = useState<boolean>(false);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  const isAnimatingRef = useRef<boolean>(false);
  const lastTransitionEndTimeRef = useRef<number>(0);
  const isHeaderActiveRef = useRef<boolean>(false);

  const carouselItems = content.features.carouselItems;
  const totalItems = carouselItems.length;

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

    let cardHeight = Math.min(540, Math.max(260, Math.round(vh * (vw < 768 ? 0.48 : 0.54))));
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

    let slotY = vh * 0.52;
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

  // Programmatic continuous motion value: 0 (Hero) ↔ 1 (Features)
  const progress = useMotionValue<number>(0);

  // Compositor-only transforms & opacity (no layout or paint thrash)
  const heroBgScale = useTransform(progress, [0, 1], [1, 1.04]);
  const heroBgOpacity = useTransform(progress, [0, 0.7], [1, 0]);

  const heroContentY = useTransform(progress, [0, 0.55], [0, -28]);
  const heroContentOpacity = useTransform(progress, [0, 0.45], [1, 0]);
  const heroPointerEvents = useTransform(progress, (v) => (v > 0.1 ? 'none' : 'auto'));

  // Expanding surface (strictly transform + opacity, no width/height/borderRadius/boxShadow)
  const backdropScale = useTransform(progress, [0, 1], [0.9, 1]);
  const backdropY = useTransform(progress, [0, 1], [startDeltaY * 0.25, 0]);
  const backdropOpacity = useTransform(progress, [0, 0.35], [0, 1]);

  const phoneY = useTransform(progress, [0, 1], [startDeltaY, 0]);

  const featuresHeaderY = useTransform(progress, [0.25, 0.85], [20, 0]);
  const featuresHeaderOpacity = useTransform(progress, [0.25, 0.85], [0, 1]);

  const controlsY = useTransform(progress, [0.35, 0.9], [16, 0]);
  const controlsOpacity = useTransform(progress, [0.35, 0.9], [0, 1]);
  const controlsPointerEvents = useTransform(progress, (v) => (v >= 0.9 ? 'auto' : 'none'));

  const arrowsOpacity = useTransform(progress, [0.35, 0.9], [0, 1]);

  const syncHeaderVisibility = useCallback((visible: boolean) => {
    if (isHeaderActiveRef.current !== visible) {
      isHeaderActiveRef.current = visible;
      setIsHeaderVisible(visible);
    }
  }, []);

  const transitionToFeatures = useCallback(
    (onDone?: () => void) => {
      if (isAnimatingRef.current || activeViewRef.current === 'features') return;
      isAnimatingRef.current = true;
      setIsAnimating(true);
      setHasEnteredFeatures(true);
      setActiveView('features');
      activeViewRef.current = 'features';

      if (prefersReducedMotion) {
        progress.set(1);
        syncHeaderVisibility(true);
        setIsTransitionComplete(true);
        isAnimatingRef.current = false;
        setIsAnimating(false);
        lastTransitionEndTimeRef.current = Date.now();
        onDone?.();
        return;
      }

      animate(progress, 1, {
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (latest) => {
          if (latest >= 0.35) {
            syncHeaderVisibility(true);
          }
        },
        onComplete: () => {
          setIsTransitionComplete(true);
          isAnimatingRef.current = false;
          setIsAnimating(false);
          lastTransitionEndTimeRef.current = Date.now();
          onDone?.();
        },
      });
    },
    [prefersReducedMotion, progress, syncHeaderVisibility]
  );

  const transitionToHero = useCallback(() => {
    if (isAnimatingRef.current || activeViewRef.current === 'hero') return;
    if (typeof window !== 'undefined' && window.scrollY > 5) return;

    isAnimatingRef.current = true;
    setIsAnimating(true);

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    setVirtualIndex((prev) => {
      const currentMod = ((prev % totalItems) + totalItems) % totalItems;
      let diff = 3 - currentMod;
      if (diff > totalItems / 2) diff -= totalItems;
      if (diff < -totalItems / 2) diff += totalItems;
      return prev + diff;
    });

    setActiveView('hero');
    activeViewRef.current = 'hero';
    setIsTransitionComplete(false);

    if (prefersReducedMotion) {
      progress.set(0);
      syncHeaderVisibility(false);
      isAnimatingRef.current = false;
      setIsAnimating(false);
      lastTransitionEndTimeRef.current = Date.now();
      return;
    }

    animate(progress, 0, {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (latest < 0.35) {
          syncHeaderVisibility(false);
        }
      },
      onComplete: () => {
        isAnimatingRef.current = false;
        setIsAnimating(false);
        lastTransitionEndTimeRef.current = Date.now();
      },
    });
  }, [prefersReducedMotion, progress, syncHeaderVisibility, totalItems]);

  // Snap to features if user loads scrolled down or with a section hash
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.location.hash || window.scrollY > 30) {
      queueMicrotask(() => {
        progress.set(1);
        activeViewRef.current = 'features';
        setActiveView('features');
        setHasEnteredFeatures(true);
        setIsTransitionComplete(true);
        syncHeaderVisibility(true);
      });
    }
  }, [progress, syncHeaderVisibility]);

  // If user drags scrollbar from Hero down into later sections, sync to features
  useEffect(() => {
    const handleScroll = () => {
      if (typeof window === 'undefined') return;
      if (window.scrollY > 24 && activeViewRef.current === 'hero' && !isAnimatingRef.current) {
        progress.set(1);
        activeViewRef.current = 'features';
        setActiveView('features');
        setHasEnteredFeatures(true);
        setIsTransitionComplete(true);
        syncHeaderVisibility(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [progress, syncHeaderVisibility]);

  // Wheel gesture interceptor for the single Hero <-> Features transition
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const now = Date.now();

      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }

      if (now - lastTransitionEndTimeRef.current < 450) {
        if (activeViewRef.current === 'hero' || window.scrollY <= 5) {
          e.preventDefault();
        }
        return;
      }

      if (activeViewRef.current === 'hero') {
        if (e.deltaY > 12) {
          e.preventDefault();
          transitionToFeatures();
        } else if (e.deltaY < -12) {
          e.preventDefault();
        }
      } else if (activeViewRef.current === 'features' && window.scrollY <= 5) {
        if (e.deltaY < -12) {
          e.preventDefault();
          transitionToHero();
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [transitionToFeatures, transitionToHero]);

  // Touch swipe gesture interceptor for Hero <-> Features
  useEffect(() => {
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
      const deltaY = touchStartY - currentY;
      const deltaX = touchStartX - currentX;

      if (Math.abs(deltaX) > Math.abs(deltaY)) return;

      if (isAnimatingRef.current) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      const now = Date.now();
      if (now - lastTransitionEndTimeRef.current < 450) {
        if (activeViewRef.current === 'hero' || window.scrollY <= 5) {
          if (e.cancelable) e.preventDefault();
        }
        return;
      }

      if (activeViewRef.current === 'hero') {
        if (deltaY > 25) {
          if (e.cancelable) e.preventDefault();
          transitionToFeatures();
        } else if (deltaY < -15) {
          if (e.cancelable) e.preventDefault();
        }
      } else if (activeViewRef.current === 'features') {
        if (window.scrollY <= 5 && deltaY < -25) {
          if (e.cancelable) e.preventDefault();
          transitionToHero();
        }
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [transitionToFeatures, transitionToHero]);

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

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnimatingRef.current) {
        if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) {
          e.preventDefault();
        }
        return;
      }

      if (activeViewRef.current === 'hero') {
        if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
          e.preventDefault();
          transitionToFeatures();
        }
      } else if (activeViewRef.current === 'features') {
        if (window.scrollY <= 5 && ['ArrowUp', 'PageUp'].includes(e.key)) {
          e.preventDefault();
          transitionToHero();
        } else if (isTransitionComplete) {
          if (e.key === 'ArrowLeft') goPrev();
          else if (e.key === 'ArrowRight') goNext();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transitionToFeatures, transitionToHero, isTransitionComplete, goPrev, goNext]);

  // Horizontal wheel + touch swipe on the carousel
  const carouselTouchXRef = useRef<number | null>(null);

  const handleCarouselWheel = (e: React.WheelEvent) => {
    if (!isTransitionComplete) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 25) {
      if (e.deltaX > 0) goNext();
      else goPrev();
    }
  };

  const handleCarouselTouchStart = (e: React.TouchEvent) => {
    if (!isTransitionComplete || e.touches.length === 0) return;
    carouselTouchXRef.current = e.touches[0].clientX;
  };

  const handleCarouselTouchEnd = (e: React.TouchEvent) => {
    if (!isTransitionComplete || carouselTouchXRef.current === null || e.changedTouches.length === 0) {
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
  // Mount only center phone on initial Hero load; mount flanking carousel slides once features view activates
  const visibleOffsets = hasEnteredFeatures
    ? isDesktop
      ? [-3, -2, -1, 0, 1, 2, 3]
      : [-2, -1, 0, 1, 2]
    : [0];

  return (
    <>
      <TopBar visible={isHeaderVisible} />

      <section
        ref={containerRef}
        className="relative w-full h-[100svh] min-h-[100svh] overflow-hidden bg-[#f6f7fb] select-none"
        aria-label={content.hero.headline}
      >
        {/* Layer 1: Lightweight Hero Background (soft light gradient + subtle purple radial glow) */}
        <motion.div
          style={
            prefersReducedMotion
              ? { opacity: activeView === 'hero' ? 1 : 0 }
              : {
                  scale: heroBgScale,
                  opacity: heroBgOpacity,
                  willChange: isAnimating ? 'transform, opacity' : 'auto',
                }
          }
          className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden bg-gradient-to-b from-[#f2ecfc] via-[#f6f7fb] to-[#eef2ff]"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(ellipse_at_50%_75%,rgba(126,34,206,0.12),transparent_65%)]"
          />
        </motion.div>

        {/* Layer 2: Hero Content */}
        <motion.div
          style={
            prefersReducedMotion
              ? {
                  opacity: activeView === 'hero' ? 1 : 0,
                  y: 0,
                  pointerEvents: activeView === 'hero' ? 'auto' : 'none',
                }
              : {
                  opacity: heroContentOpacity,
                  y: heroContentY,
                  pointerEvents: heroPointerEvents as unknown as React.CSSProperties['pointerEvents'],
                  willChange: isAnimating ? 'transform, opacity' : 'auto',
                }
          }
          className="absolute top-[3.5svh] sm:top-[5svh] z-20 w-full max-w-2xl px-5 sm:px-6 text-center flex flex-col items-center left-1/2 -translate-x-1/2"
        >
          {/* Brand Logo in Hero */}
          <div className="relative h-7 sm:h-8 w-28 sm:w-32 mb-3">
            <Image
              src="/assets/logos/kalyani-motors.png"
              alt="Kalyani Motors"
              fill
              className="object-contain"
              sizes="128px"
            />
          </div>

          <h1 className="text-[28px] sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] max-w-xl">
            {content.hero.headline}
          </h1>

          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-slate-600 max-w-md font-medium leading-snug">
            {content.hero.supportingLine}
          </p>

          <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={triggerDownloadPopover}
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-full shadow-md shadow-purple-900/15 active:scale-[0.98] transition-transform duration-150 cursor-pointer pointer-events-auto"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{content.hero.ctaLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => transitionToFeatures()}
              className="inline-flex items-center justify-center gap-1 px-3 min-h-[44px] text-xs sm:text-sm text-slate-600 hover:text-purple-700 font-semibold cursor-pointer transition-colors pointer-events-auto"
            >
              <span>{content.hero.scrollPrompt}</span>
              <ChevronDown className="w-4 h-4 text-purple-600" aria-hidden="true" />
            </button>
          </div>
        </motion.div>

        {/* Layer 3: Expanding Features Surface (compositor-only transform + opacity) */}
        <motion.div
          style={
            prefersReducedMotion
              ? {
                  opacity: activeView === 'features' ? 1 : 0,
                }
              : {
                  scale: backdropScale,
                  y: backdropY,
                  opacity: backdropOpacity,
                  willChange: isAnimating ? 'transform, opacity' : 'auto',
                }
          }
          className="absolute inset-0 bg-[#f6f7fb] pointer-events-none z-10 origin-center"
        />

        {/* Layer 4: Features + Benefits Carousel */}
        <div className="relative z-30 w-full h-full flex flex-col justify-between pt-16 sm:pt-20 pb-3 sm:pb-4 px-3 sm:px-6 pointer-events-none">
          {/* Top: Section Heading */}
          <motion.div
            style={
              prefersReducedMotion
                ? { opacity: activeView === 'features' ? 1 : 0, y: 0 }
                : {
                    opacity: featuresHeaderOpacity,
                    y: featuresHeaderY,
                    willChange: isAnimating ? 'transform, opacity' : 'auto',
                  }
            }
            className="w-full max-w-2xl mx-auto text-center select-none shrink-0 min-h-[56px] sm:h-16 flex flex-col justify-center px-3"
          >
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-purple-700">
              {content.features.eyebrow}
            </span>
            <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight mt-0.5">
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
            {/* Left & Right Navigation Arrows */}
            <motion.div
              style={
                prefersReducedMotion
                  ? { opacity: activeView === 'features' ? 1 : 0 }
                  : { opacity: arrowsOpacity }
              }
              className={`absolute inset-x-1 sm:inset-x-8 lg:inset-x-12 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none z-40 ${
                isTransitionComplete ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous benefit"
                tabIndex={isTransitionComplete ? 0 : -1}
                className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/95 border border-slate-200/90 shadow-md hover:shadow-lg transition-transform duration-150 pointer-events-auto hover:bg-purple-50 hover:border-purple-300 active:scale-95 text-slate-800 hover:text-purple-700 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next benefit"
                tabIndex={isTransitionComplete ? 0 : -1}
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

            {/* Carousel Track */}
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
                      y: prefersReducedMotion ? 0 : phoneY,
                      willChange: isAnimating ? 'transform' : 'auto',
                    }}
                    className="absolute flex items-center justify-center pointer-events-auto"
                  >
                    <motion.div
                      onClick={() => {
                        if (!isTransitionComplete) return;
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
                        prefersReducedMotion
                          ? { duration: 0 }
                          : isTransitionComplete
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
                        willChange: isAnimating ? 'transform, opacity' : 'auto',
                      }}
                      className={`relative shrink-0 ${
                        isCenterCard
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
            style={
              prefersReducedMotion
                ? {
                    opacity: activeView === 'features' ? 1 : 0,
                    pointerEvents: activeView === 'features' ? 'auto' : 'none',
                  }
                : {
                    opacity: controlsOpacity,
                    y: controlsY,
                    pointerEvents: controlsPointerEvents as unknown as React.CSSProperties['pointerEvents'],
                    willChange: isAnimating ? 'transform, opacity' : 'auto',
                  }
            }
            className="w-full shrink-0 flex flex-col items-center select-none justify-center"
          >
            <div className="min-h-[48px] flex flex-col items-center justify-center text-center px-4 max-w-xl mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`caption-${activeIndex}`}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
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
                  onClick={() => isTransitionComplete && goToSlide(i)}
                  aria-label={`Go to benefit ${i + 1} of ${totalItems}`}
                  tabIndex={isTransitionComplete ? 0 : -1}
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
    </>
  );
}
