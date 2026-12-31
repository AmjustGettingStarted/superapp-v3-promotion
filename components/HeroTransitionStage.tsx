'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { Power } from 'lucide-react';
import { PhoneFrame } from './PhoneFrame';
import { TopBar } from './TopBar';
import { ChapterCards } from './ChapterCards';
import { PixelDissolveOverlay, type DissolveOrigin } from './PixelDissolveOverlay';
import { content } from '@/lib/siteConfig';
import { triggerDownloadPopover } from '@/lib/downloadTrigger';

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
}

function StaticHeroCards({ className = '' }: { className?: string }) {
  const cards = content.hero.staticCards;
  return (
    <div aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <div className="absolute left-0 top-2 sm:top-4 z-30 bg-surface/95 backdrop-blur-xl border border-hairline rounded-[16px] px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 max-w-[126px] sm:max-w-[168px]">
        <span className="w-2 h-2 rounded-full bg-royal shrink-0" />
        <span className="text-[11px] sm:text-xs font-medium text-foreground leading-tight">
          {cards[0]}
        </span>
      </div>

      <div className="absolute right-0 top-[44%] -translate-y-1/2 z-30 bg-surface/95 backdrop-blur-xl border border-hairline rounded-[16px] px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 max-w-[122px] sm:max-w-[164px]">
        <span className="w-2 h-2 rounded-full bg-violet shrink-0" />
        <span className="text-[11px] sm:text-xs font-medium text-foreground leading-tight">
          {cards[1]}
        </span>
      </div>

      <div className="absolute left-0 bottom-2 sm:bottom-5 z-30 bg-surface/95 backdrop-blur-xl border border-hairline rounded-[16px] px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 max-w-[120px] sm:max-w-[160px]">
        <span className="w-2 h-2 rounded-full bg-lavender shrink-0" />
        <span className="text-[11px] sm:text-xs font-medium text-foreground leading-tight">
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
            stroke="var(--lavender)"
            strokeWidth="6"
            strokeDasharray="1.4 4.88"
          />
          <circle
            cx="66"
            cy="66"
            r="60"
            fill="none"
            stroke="var(--violet)"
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
          className={`relative z-10 w-[104px] h-[104px] rounded-full bg-primary hover:bg-primary-hover text-on-primary flex flex-col items-center justify-center gap-1 transition-transform duration-150 cursor-pointer pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-dark focus-visible:ring-offset-2 focus-visible:ring-offset-indigo ${
            isPressed ? 'scale-92' : 'active:scale-95'
          }`}
        >
          <Power className="w-6 h-6 stroke-[2]" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-tight leading-none">
            {content.hero.startLabel}
          </span>
        </button>
      </div>

      <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-dark select-none">
        {content.hero.pushToStartLabel}
      </span>

      <button
        type="button"
        onClick={triggerDownloadPopover}
        tabIndex={tabIndex}
        className="inline-flex min-h-[44px] items-center px-3 text-sm font-medium text-lavender underline underline-offset-4 hover:text-surface cursor-pointer pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-dark focus-visible:ring-offset-2 focus-visible:ring-offset-indigo rounded-lg"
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
}: HeroTransitionStageProps) {
  const heroSectionRef = useRef<HTMLElement>(null);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const activeView: 'hero' | 'features' = activePage === 0 ? 'hero' : 'features';
  const isFeaturesActive = activePage === 1 && !isAnimating && !isDissolving;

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

  const heroProgress = useTransform(stageProgress, (v) => Math.max(0, Math.min(1, v)));

  const heroBgScale = useTransform(heroProgress, [0, 1], [1, 1.03]);
  const heroBgOpacity = useTransform(heroProgress, [0, 0.7], [1, 0]);

  const heroContentY = useTransform(heroProgress, [0, 0.55], [0, -24]);
  const heroContentOpacity = useTransform(heroProgress, [0, 0.45], [1, 0]);
  const heroPointerEvents = useTransform(heroProgress, (v) => (v > 0.1 ? 'none' : 'auto'));

  const backdropScale = useTransform(heroProgress, [0, 1], [0.92, 1]);
  const backdropOpacity = useTransform(heroProgress, [0, 0.35], [0, 1]);

  const featuresHeaderY = useTransform(heroProgress, [0.25, 0.85], [18, 0]);
  const featuresHeaderOpacity = useTransform(heroProgress, [0.25, 0.85], [0, 1]);

  const cardsY = useTransform(heroProgress, [0.3, 0.95], [22, 0]);
  const cardsOpacity = useTransform(heroProgress, [0.3, 0.9], [0, 1]);

  const isHeroFeaturesAnimating = isAnimating && activePage <= 1;

  // Reduced-motion fallback: stacked Indigo Hero + Ice Lavender Chapter Cards (normal scroll)
  if (prefersReducedMotion) {
    return (
      <>
        <section
          ref={heroSectionRef}
          id="hero"
          aria-label={content.hero.headline}
          className="relative w-full min-h-[100svh] bg-indigo text-on-dark flex flex-col justify-between overflow-hidden"
        >
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
            <defs>
              <pattern id="rm-hero-dots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="var(--lavender)" fillOpacity="0.1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#rm-hero-dots)" />
          </svg>

          <TopBar />

          <div className="relative z-10 w-full max-w-[1200px] mx-auto px-5 sm:px-8 pt-4 pb-6 flex-1 grid grid-cols-1 md:grid-cols-12 items-center gap-6">
            <div className="md:col-span-5 lg:col-span-6 flex flex-col items-start text-left">
              <h1 className="text-[36px] sm:text-[46px] lg:text-[58px] font-[460] text-on-dark tracking-[-0.028em] leading-[1.0] max-w-lg">
                {content.hero.headline}
              </h1>
              <p className="mt-3 text-base text-muted-dark max-w-md leading-[1.45]">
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

            <div className="md:col-span-7 lg:col-span-6 relative flex items-center justify-center py-2">
              <div className="relative w-full max-w-[374px] sm:max-w-[420px] md:max-w-[460px] h-[250px] sm:h-[320px] md:h-[400px] flex items-end justify-center">
                <div
                  aria-hidden="true"
                  className="w-[176px] sm:w-[210px] md:w-[240px] lg:w-[286px] h-[94%] rounded-t-full bg-lavender"
                />
                <div className="absolute bottom-0 h-[88%] md:h-[86%] aspect-[928/2092]">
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
          className="relative w-full min-h-[100svh] py-12 sm:py-16 bg-background text-foreground flex flex-col justify-center"
        >
          <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 text-left">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-royal">
              {content.features.eyebrow}
            </span>
            <h2 className="mt-1 text-[28px] sm:text-[36px] lg:text-[42px] font-[460] text-foreground tracking-[-0.022em] leading-[1.08]">
              {content.features.heading}
            </h2>
            <p className="mt-1.5 text-base text-secondary max-w-lg">
              {content.features.subheading}
            </p>
          </div>

          <div className="mt-8">
            <ChapterCards isInteractive />
          </div>
        </section>
      </>
    );
  }

  return (
    <section
      ref={heroSectionRef}
      id="hero"
      className={
        activeView === 'hero'
          ? 'relative w-full h-[100svh] min-h-[100svh] overflow-hidden bg-indigo select-none'
          : 'relative w-full min-h-[100svh] overflow-x-clip bg-background'
      }
      aria-label={content.hero.headline}
    >
      {/* Layer 1: Flat Indigo Hero Surface + Fine SVG Dot Grid */}
      <motion.div
        style={{
          scale: heroBgScale,
          opacity: heroBgOpacity,
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden bg-indigo"
      >
        <svg aria-hidden="true" className="h-full w-full">
          <defs>
            <pattern id="hero-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="var(--lavender)" fillOpacity="0.1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-dot-grid)" />
        </svg>
      </motion.div>

      {/* Layer 2: Non-Sticky Hero Header + Copy + Lavender Arch + Hero Phone + Cards + Push-to-Start */}
      <motion.div
        style={{
          opacity: heroContentOpacity,
          y: heroContentY,
          pointerEvents: heroPointerEvents as unknown as React.CSSProperties['pointerEvents'],
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        aria-hidden={activeView !== 'hero'}
        inert={activeView !== 'hero' ? true : undefined}
        className="absolute inset-0 z-20 w-full h-[100svh] flex flex-col justify-between"
      >
        <TopBar />

        <div className="w-full max-w-[1200px] mx-auto px-3 sm:px-8 pt-2 pb-4 sm:pb-6 flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 md:items-center md:gap-6 lg:gap-8">
          {/* Copy + Desktop Push-to-Start */}
          <div className="md:col-span-5 lg:col-span-6 px-2 sm:px-0 flex flex-col items-start text-left shrink-0">
            <h1 className="text-[34px] sm:text-[42px] lg:text-[58px] font-[460] text-on-dark tracking-[-0.028em] leading-[1.0] max-w-lg">
              {content.hero.headline}
            </h1>
            <p className="mt-2 sm:mt-3 text-[15px] sm:text-base text-muted-dark max-w-md leading-[1.4]">
              {content.hero.supportingLine}
            </p>

            {/* Desktop Thumb Action */}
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

          {/* Middle Arch + Hero Phone + 3 Static Flat Cards */}
          <div className="md:col-span-7 lg:col-span-6 relative flex-1 min-h-0 w-full flex items-center justify-center my-2 md:my-0 md:h-[420px] lg:h-[480px]">
            <div className="relative w-full max-w-[374px] sm:max-w-[420px] md:max-w-[460px] lg:max-w-[500px] h-full max-h-[290px] md:max-h-[440px] flex items-end justify-center">
              <div
                aria-hidden="true"
                className="hidden md:block absolute left-1/2 -translate-x-1/2 top-4 w-[240px] lg:w-[290px] h-[340px] lg:h-[395px] rounded-[16px] border border-lavender/25"
              />

              <div
                aria-hidden="true"
                className="w-[176px] sm:w-[210px] md:w-[240px] lg:w-[286px] h-[94%] rounded-t-full bg-lavender"
              />

              <div className="absolute bottom-0 h-[88%] md:h-[86%] aspect-[928/2092] pointer-events-none">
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

      {/* Layer 3: Expanding Ice Lavender Features Surface (transform + opacity only) */}
      <motion.div
        style={{
          scale: backdropScale,
          opacity: backdropOpacity,
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        className="absolute inset-0 bg-background pointer-events-none z-10 origin-center"
      />

      {/* Layer 4: Features Chapter Cards Section */}
      <div
        id="features"
        aria-hidden={activeView !== 'features'}
        inert={activeView !== 'features' ? true : undefined}
        className={`relative z-30 w-full min-h-[100svh] flex flex-col justify-center py-10 sm:py-12 lg:py-14 ${
          activeView === 'features' ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <motion.div
          style={{
            opacity: featuresHeaderOpacity,
            y: featuresHeaderY,
            willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
          }}
          className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 text-left select-none shrink-0"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-royal">
            {content.features.eyebrow}
          </span>
          <h2 className="mt-1 text-[28px] sm:text-[36px] lg:text-[42px] font-[460] text-foreground tracking-[-0.022em] leading-[1.06]">
            {content.features.heading}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-secondary max-w-lg leading-snug">
            {content.features.subheading}
          </p>
        </motion.div>

        <motion.div
          style={{
            opacity: cardsOpacity,
            y: cardsY,
            willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
          }}
          className="mt-7 sm:mt-8 lg:mt-10 w-full"
        >
          <ChapterCards isInteractive={isFeaturesActive} />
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
