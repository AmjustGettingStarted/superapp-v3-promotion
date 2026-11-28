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
import { ArrowDown, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { PhoneFrame } from './PhoneFrame';
import { useLenis } from './LenisProvider';
import { siteConfig } from '@/config/site';

interface HeroTransitionStageProps {
  onHeaderVisibilityChange?: (visible: boolean) => void;
}

export function HeroTransitionStage({ onHeaderVisibilityChange }: HeroTransitionStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerSlotRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { lenis, pause, resume } = useLenis();

  // Active view: 'hero' (progress = 0) or 'features' (progress = 1)
  const [activeView, setActiveView] = useState<'hero' | 'features'>('hero');
  const activeViewRef = useRef<'hero' | 'features'>('hero');
  activeViewRef.current = activeView;

  // Active carousel item index (0..6), defaults to 3 (Hero Phone / Home)
  const [activeIndex, setActiveIndex] = useState<number>(3);
  const [isTransitionComplete, setIsTransitionComplete] = useState<boolean>(false);

  // Animation lock and cooldown refs to absorb mouse wheel / trackpad momentum
  const isAnimatingRef = useRef<boolean>(false);
  const lastTransitionEndTimeRef = useRef<number>(0);
  const isHeaderActiveRef = useRef<boolean>(false);
  const topSettledTimeRef = useRef<number>(0);

  const totalItems = siteConfig.carouselItems.length;

  // Responsive card dimensions & deterministic delta calculation
  const [dimensions, setDimensions] = useState({
    cardWidth: 219,
    cardHeight: 460,
    stepX: 280,
    vw: 1200,
    vh: 800,
  });
  const [startDeltaY, setStartDeltaY] = useState(240);
  const [slotCenterY, setSlotCenterY] = useState(400);

  const updateMeasurements = useCallback(() => {
    if (typeof window === 'undefined') return;
    const vh = window.innerHeight;
    const vw = window.innerWidth;

    const cardHeight = Math.min(580, Math.max(320, Math.round(vh * 0.56)));
    const cardWidth = Math.round(cardHeight * (488 / 1024));

    let step = 280;
    if (vw < 640) {
      step = Math.min(210, Math.round(vw * 0.52));
    } else if (vw < 1024) {
      step = Math.min(260, Math.round(vw * 0.38));
    } else {
      // Desktop: 5 visible cards. Scale stepX proportionally to cardWidth and available width
      const targetStep = Math.round(cardWidth * 1.12);
      const maxStep = Math.floor((vw / 2 - 40 - (cardWidth * 0.8) / 2) / 2);
      step = Math.max(Math.round(cardWidth * 0.8), Math.min(targetStep, maxStep));
    }

    setDimensions({ cardWidth, cardHeight, stepX: step, vw, vh });

    // Target bottom in hero view: 16px on mobile, 20px on desktop/laptop
    const bottomMargin = vw < 640 ? 16 : 20;
    const targetBottom = vh - bottomMargin;
    const targetCenterY = targetBottom - cardHeight / 2;

    // Slot center in Features view:
    let slotY = vh * 0.51;
    if (centerSlotRef.current) {
      const rect = centerSlotRef.current.getBoundingClientRect();
      if (rect.height > 0) {
        slotY = rect.top + rect.height / 2;
      }
    }

    setSlotCenterY(slotY);
    const calculatedDeltaY = Math.round(targetCenterY - slotY);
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

  // Programmatic continuous motion value: 0 (Hero) ↔ 1 (Features)
  const progress = useMotionValue<number>(0);

  // --- Choreographed Interpolations (Revolut Style) ---
  // 1. Hero background zoom & fade
  const heroBgScale = useTransform(progress, [0, 1], [1, 1.06]);
  const heroBgOpacity = useTransform(progress, [0, 0.75], [1, 0]);

  // 2. Hero copy & CTA slide up and fade out
  const heroContentY = useTransform(progress, [0, 0.6], [0, -32]);
  const heroContentOpacity = useTransform(progress, [0, 0.45], [1, 0]);
  const heroPointerEvents = useTransform(progress, (v) => (v > 0.1 ? 'none' : 'auto'));

  // 3. Expanding rounded-card backdrop centered behind the Hero phone
  // In Hero state (p = 0), initial dimensions are tucked behind the phone frame with opacity 0,
  // so the iPhone mockup sits cleanly directly on the hero cars background with zero white halo.
  const initialBackdropW = Math.max(120, dimensions.cardWidth - 16);
  const initialBackdropH = Math.max(200, dimensions.cardHeight - 16);

  const backdropWidth = useTransform(
    progress,
    (p) => initialBackdropW + (dimensions.vw - initialBackdropW) * p
  );
  const backdropHeight = useTransform(
    progress,
    (p) => initialBackdropH + (dimensions.vh - initialBackdropH) * p
  );
  const backdropX = useTransform(
    progress,
    (p) => {
      const w = initialBackdropW + (dimensions.vw - initialBackdropW) * p;
      return (dimensions.vw / 2) - w / 2;
    }
  );
  const backdropY = useTransform(
    progress,
    (p) => {
      const h = initialBackdropH + (dimensions.vh - initialBackdropH) * p;
      const currentCenterY = (slotCenterY + startDeltaY) + (dimensions.vh * 0.5 - (slotCenterY + startDeltaY)) * p;
      return currentCenterY - h / 2;
    }
  );
  const backdropRadius = useTransform(progress, [0, 0.75, 1], [32, 14, 0]);
  const backdropOpacity = useTransform(progress, [0, 0.05, 0.25], [0, 0.4, 1]);
  const backdropShadow = useTransform(
    progress,
    [0, 0.08, 0.7, 1],
    [
      '0px 0px 0px rgba(0, 0, 0, 0)',
      '0px 20px 50px rgba(0, 0, 0, 0.18)',
      '0px 10px 30px rgba(0, 0, 0, 0.08)',
      '0px 0px 0px rgba(0, 0, 0, 0)',
    ]
  );

  // 4. Center Phone vertical glide
  const phoneY = useTransform(progress, [0, 1], [startDeltaY, 0]);
  const centerPhoneScale = useTransform(progress, [0, 1], [1.0, 1.0]);

  // 5. Flanking phones fan outward simultaneously from behind center phone
  // Immediate flanking phones (diff ±1: scale 0.90, opacity 0.65)
  const leftPhone1X = useTransform(progress, [0, 1], [0, -dimensions.stepX]);
  const rightPhone1X = useTransform(progress, [0, 1], [0, dimensions.stepX]);
  const sidePhone1Scale = useTransform(progress, [0, 1], [0.84, 0.90]);
  const sidePhone1Opacity = useTransform(progress, [0.08, 0.85], [0, 0.65]);

  // Outer flanking phones for desktop (diff ±2: scale 0.80, opacity 0.35)
  const leftPhone2X = useTransform(progress, [0, 1], [0, -dimensions.stepX * 2]);
  const rightPhone2X = useTransform(progress, [0, 1], [0, dimensions.stepX * 2]);
  const sidePhone2Scale = useTransform(progress, [0, 1], [0.72, 0.80]);
  const sidePhone2Opacity = useTransform(progress, [0.12, 0.88], [0, 0.35]);

  // 6. Features UI elements (TopBar, heading, caption, dots, arrows)
  const featuresHeaderY = useTransform(progress, [0.25, 0.85], [24, 0]);
  const featuresHeaderOpacity = useTransform(progress, [0.25, 0.85], [0, 1]);

  const controlsY = useTransform(progress, [0.35, 0.9], [18, 0]);
  const controlsOpacity = useTransform(progress, [0.35, 0.9], [0, 1]);
  const controlsPointerEvents = useTransform(progress, (v) => (v >= 0.9 ? 'auto' : 'none'));

  const arrowsOpacity = useTransform(progress, [0.35, 0.9], [0, 1]);

  // --- Programmatic Transition Triggers ---
  const transitionToFeatures = useCallback(
    (onDone?: () => void) => {
      if (isAnimatingRef.current || activeViewRef.current === 'features') return;
      isAnimatingRef.current = true;
      pause();

      animate(progress, 1, {
        duration: prefersReducedMotion ? 0.05 : 0.8,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (latest) => {
          if (latest >= 0.35 && !isHeaderActiveRef.current) {
            isHeaderActiveRef.current = true;
            onHeaderVisibilityChange?.(true);
          }
        },
        onComplete: () => {
          activeViewRef.current = 'features';
          setActiveView('features');
          setIsTransitionComplete(true);
          isAnimatingRef.current = false;
          lastTransitionEndTimeRef.current = Date.now();
          resume();
          onDone?.();
        },
      });
    },
    [animate, onHeaderVisibilityChange, pause, prefersReducedMotion, progress, resume]
  );

  const transitionToHero = useCallback(() => {
    if (isAnimatingRef.current || activeViewRef.current === 'hero') return;
    if (typeof window !== 'undefined' && window.scrollY > 5) return;

    isAnimatingRef.current = true;
    pause();

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    // Reset active card back to continuous Home Phone (index 3)
    setActiveIndex(3);
    setIsTransitionComplete(false);

    animate(progress, 0, {
      duration: prefersReducedMotion ? 0.05 : 0.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (latest < 0.35 && isHeaderActiveRef.current) {
          isHeaderActiveRef.current = false;
          onHeaderVisibilityChange?.(false);
        }
      },
      onComplete: () => {
        activeViewRef.current = 'hero';
        setActiveView('hero');
        isAnimatingRef.current = false;
        lastTransitionEndTimeRef.current = Date.now();
      },
    });
  }, [animate, onHeaderVisibilityChange, pause, prefersReducedMotion, progress]);

  // Initialize view state based on mount conditions (URL hash or scroll position)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.location.hash === '#store-download' || window.scrollY > 50) {
      progress.set(1);
      activeViewRef.current = 'features';
      setActiveView('features');
      setIsTransitionComplete(true);
      isHeaderActiveRef.current = true;
      onHeaderVisibilityChange?.(true);
      resume();
    } else {
      progress.set(0);
      activeViewRef.current = 'hero';
      setActiveView('hero');
      setIsTransitionComplete(false);
      isHeaderActiveRef.current = false;
      onHeaderVisibilityChange?.(false);
      pause();
    }
  }, [onHeaderVisibilityChange, pause, progress, resume]);

  // Keep track of scrollY to determine when user has settled at top in Features
  useEffect(() => {
    const handleScroll = () => {
      if (typeof window === 'undefined') return;
      if (window.scrollY <= 5) {
        if (topSettledTimeRef.current === 0) {
          topSettledTimeRef.current = Date.now();
        }
      } else {
        topSettledTimeRef.current = 0;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- Single Scroll Gesture Interceptor (Wheel, Touch, Keyboard) ---
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // Allow horizontal trackpad navigation on carousel without interception
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const now = Date.now();

      // If an animation is in flight, swallow all vertical scroll events
      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }

      // Absorb wheel inertia during cooldown window
      if (now - lastTransitionEndTimeRef.current < 450) {
        if (activeViewRef.current === 'hero' || window.scrollY <= 5) {
          e.preventDefault();
        }
        return;
      }

      if (activeViewRef.current === 'hero') {
        // In Hero: a single downward scroll flick drives transition to Features
        if (e.deltaY > 12) {
          e.preventDefault();
          transitionToFeatures();
        } else if (e.deltaY < -12) {
          e.preventDefault();
        }
      } else if (activeViewRef.current === 'features') {
        // In Features: if at top (scrollY <= 5), an upward scroll flick returns to Hero
        if (window.scrollY <= 5) {
          if (e.deltaY < -12) {
            e.preventDefault();
            transitionToHero();
          }
          // Downward scroll moves naturally into Footer (do not preventDefault)
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [transitionToFeatures, transitionToHero]);

  // Touch Swipe Gesture Interceptor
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
      const deltaY = touchStartY - currentY; // positive = swipe up = scroll down
      const deltaX = touchStartX - currentX;

      // Ignore horizontal swipes intended for carousel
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

  // Keyboard Navigation
  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalItems) % totalItems);
  }, [totalItems]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalItems);
  }, [totalItems]);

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

  // Horizontal wheel for carousel in Features view
  const handleCarouselWheel = (e: React.WheelEvent) => {
    if (!isTransitionComplete) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 25) {
      if (e.deltaX > 0) goNext();
      else goPrev();
    }
  };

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
    if (activeViewRef.current === 'hero') {
      transitionToFeatures(() => {
        setTimeout(() => {
          const el = document.getElementById('store-download');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      });
    } else {
      const el = document.getElementById('store-download');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[100svh] min-h-[100svh] overflow-hidden bg-[#f6f7fb] select-none"
      aria-label="Kalyani Motors App Features"
    >
      {/* Layer 1: Hero Background with cars lineup */}
      <motion.div
        style={
          prefersReducedMotion
            ? { opacity: activeView === 'hero' ? 1 : 0 }
            : {
                scale: heroBgScale,
                opacity: heroBgOpacity,
              }
        }
        className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden"
      >
        <Image
          src="/assets/hero-bg.jpg"
          alt="Kalyani Motors Maruti Suzuki Lineup"
          fill
          priority
          className="object-cover object-[center_30%]"
        />
        {/* Dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/35" />
      </motion.div>

      {/* Layer 2: Hero Content (Headline, Description, CTA, Scroll Prompt) */}
      <motion.div
        style={
          prefersReducedMotion
            ? { opacity: activeView === 'hero' ? 1 : 0, y: 0 }
            : {
                opacity: heroContentOpacity,
                y: heroContentY,
                pointerEvents: heroPointerEvents as unknown as React.CSSProperties['pointerEvents'],
              }
        }
        className="absolute top-[2.5svh] sm:top-[3.5svh] z-20 w-full max-w-4xl px-4 sm:px-6 text-center flex flex-col items-center left-1/2 -translate-x-1/2"
      >
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight max-w-xl drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)]">
          Drive Your World With Ease.
        </h1>

        <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-slate-100 max-w-md font-medium leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
          All-in-one automotive access for Arena, Nexa &amp; TrueValue. Explore cars, book services, and manage your vehicle on the go.
        </p>

        <div className="mt-2.5 sm:mt-3 flex items-center justify-center">
          <a
            href="#store-download"
            onClick={handleScrollToDownload}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-600 rounded-full shadow-xl shadow-black/50 hover:scale-105 active:scale-95 transition-all duration-200 border border-purple-400/40 cursor-pointer pointer-events-auto"
          >
            <span>Download the app</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => transitionToFeatures()}
          className="mt-2 flex items-center gap-1 text-[11px] text-slate-200 font-medium drop-shadow-md cursor-pointer hover:text-white transition-colors pointer-events-auto"
        >
          <span>Scroll to explore features</span>
          <ChevronDown className="w-3 h-3 text-purple-300 animate-pulse" />
        </button>
      </motion.div>

      {/* Layer 3: Expanding Rounded-Rectangle Card Backdrop (Revolut Style) */}
      <motion.div
        style={
          prefersReducedMotion
            ? {
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                borderRadius: 0,
                opacity: activeView === 'features' ? 1 : 0,
              }
            : {
                position: 'absolute',
                top: 0,
                left: 0,
                x: backdropX,
                y: backdropY,
                width: backdropWidth,
                height: backdropHeight,
                borderRadius: backdropRadius,
                boxShadow: backdropShadow,
                opacity: backdropOpacity,
              }
        }
        className="bg-[#f6f7fb] pointer-events-none z-10 will-change-[transform,width,height,border-radius,opacity]"
      />

      {/* Layer 4: Features Final Layout */}
      <div className="relative z-30 w-full h-full flex flex-col justify-between pt-16 sm:pt-20 md:pt-22 pb-2 sm:pb-3 px-3 sm:px-6 pointer-events-none">
        {/* Top: Section Heading */}
        <motion.div
          style={
            prefersReducedMotion
              ? { opacity: activeView === 'features' ? 1 : 0, y: 0 }
              : {
                  opacity: featuresHeaderOpacity,
                  y: featuresHeaderY,
                }
          }
          className="w-full max-w-2xl mx-auto text-center select-none shrink-0 h-14 sm:h-16 flex flex-col justify-center"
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

        {/* Middle: 3/5-Card Carousel Track */}
        <div
          onWheel={handleCarouselWheel}
          role="region"
          aria-roledescription="carousel"
          aria-label="Kalyani Motors App Features Carousel"
          className="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-visible pointer-events-auto"
        >
          {/* Left & Right Carousel Navigation Arrows (Simultaneous Fade-In) */}
          <motion.div
            style={
              prefersReducedMotion
                ? { opacity: activeView === 'features' ? 1 : 0 }
                : { opacity: arrowsOpacity }
            }
            className={`absolute inset-x-2 sm:inset-x-8 lg:inset-x-12 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none z-40 ${
              isTransitionComplete ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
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

          {/* 3-Card (Mobile/Tablet) or 5-Card (Desktop) Carousel Track Container */}
          <div className="relative w-full h-full flex items-center justify-center">
            {siteConfig.carouselItems.map((item, index) => {
              const isCenterSlot = index === 3;
              const diff = getCardDiff(index, activeIndex, totalItems);
              const isDesktop = dimensions.vw >= 1024;
              const maxDiff = isDesktop ? 2 : 1;
              const isVisible = Math.abs(diff) <= maxDiff;
              const isActive = diff === 0;
              const isFlank1 = Math.abs(diff) === 1;
              const isFlank2 = Math.abs(diff) === 2;

              // Only render visible slides (±1 on mobile/tablet, ±2 on desktop)
              if (!isVisible) {
                return null;
              }

              // Pre-calculate transition motion values for each diff slot
              const transitionX = isActive
                ? 0
                : diff === -1
                ? leftPhone1X
                : diff === 1
                ? rightPhone1X
                : diff === -2
                ? leftPhone2X
                : rightPhone2X;

              const transitionScale = isActive
                ? centerPhoneScale
                : isFlank1
                ? sidePhone1Scale
                : sidePhone2Scale;

              const transitionOpacity = isActive
                ? 1.0
                : isFlank1
                ? sidePhone1Opacity
                : sidePhone2Opacity;

              return (
                <motion.div
                  key={`slot-${item.id}`}
                  style={
                    isTransitionComplete
                      ? { y: 0 }
                      : { y: phoneY }
                  }
                  className="absolute flex items-center justify-center will-change-transform pointer-events-auto"
                >
                  <motion.div
                    onClick={() => {
                      if (!isTransitionComplete) return;
                      if (diff === -1) goPrev();
                      else if (diff === 1) goNext();
                      else if (diff === -2) setActiveIndex((prev) => (prev - 2 + totalItems) % totalItems);
                      else if (diff === 2) setActiveIndex((prev) => (prev + 2) % totalItems);
                    }}
                    aria-label={`${index + 1} of 7: ${item.title}`}
                    style={
                      !isTransitionComplete
                        ? {
                            width: dimensions.cardWidth,
                            height: dimensions.cardHeight,
                            x: transitionX,
                            scale: transitionScale,
                            opacity: transitionOpacity,
                          }
                        : {
                            width: dimensions.cardWidth,
                            height: dimensions.cardHeight,
                          }
                    }
                    animate={
                      isTransitionComplete
                        ? {
                            x: diff * dimensions.stepX,
                            scale: isActive ? 1.0 : isFlank1 ? 0.9 : 0.8,
                            opacity: isActive ? 1.0 : isFlank1 ? 0.65 : 0.35,
                          }
                        : undefined
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 30,
                    }}
                    className={`relative shrink-0 will-change-transform ${
                      isActive
                        ? 'z-30 cursor-default'
                        : isFlank1
                        ? 'z-20 cursor-pointer hover:opacity-85'
                        : 'z-10 cursor-pointer hover:opacity-60'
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

        {/* Bottom: Active Item Details & 7 Dots */}
        <motion.div
          style={
            prefersReducedMotion
              ? { opacity: activeView === 'features' ? 1 : 0, pointerEvents: activeView === 'features' ? 'auto' : 'none' }
              : {
                  opacity: controlsOpacity,
                  y: controlsY,
                  pointerEvents: controlsPointerEvents as unknown as React.CSSProperties['pointerEvents'],
                }
          }
          className="w-full shrink-0 flex flex-col items-center select-none h-14 sm:h-16 justify-center"
        >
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

          <div className="flex items-center justify-center gap-1.5 mt-1.5">
            {siteConfig.carouselItems.map((_, i) => (
              <button
                key={`dot-${i}`}
                type="button"
                onClick={() => isTransitionComplete && setActiveIndex(i)}
                aria-label={`Go to slide ${i + 1} of 7`}
                className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  i === activeIndex
                    ? 'w-5 sm:w-6 bg-purple-700'
                    : 'w-1.5 sm:w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
