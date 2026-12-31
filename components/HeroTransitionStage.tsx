'use client';

import './HeroTransitionStage.css';
import React, { useRef, useState, useEffect } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight, Power } from 'lucide-react';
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

function StaticHeroCards() {
  return (
    <div aria-hidden="true" className="hero-status">
      {content.hero.staticCards.map((label) => (
        <span key={label}>{label}</span>
      ))}
    </div>
  );
}

function HeroContent(props: PushToStartButtonProps) {
  return (
    <>
      <TopBar />
      <div className="hero-layout">
        <div className="hero-copy">
          <h1>
            Kalyani Motors{' '}
            <span>
              Super App Pro
              <svg aria-hidden="true" viewBox="0 0 72 60">
                <path fill="var(--lavender)" d="M0 60 26 30 72 0 35 36Z" />
                <path fill="var(--violet)" d="M0 60 26 30 72 0Z" />
              </svg>
            </span>
          </h1>
          <p>{content.hero.supportingLine}</p>
        </div>
        <div className="hero-stage">
          <div className="hero-scene">
            <div aria-hidden="true" className="hero-glass" />
            <div aria-hidden="true" className="hero-podium" />
            <PhoneFrame
              screenImage="/assets/screens/img3.png"
              alt={content.hero.headline}
              priority
              className="hero-phone"
            />
            <StaticHeroCards />
          </div>
        </div>
        <div className="hero-controls">
          <PushToStartControl {...props} />
        </div>
      </div>
    </>
  );
}

interface PushToStartButtonProps {
  onPress: (origin?: DissolveOrigin) => void;
  isBeamActive: boolean;
  prefersReducedMotion: boolean;
  tabIndex?: number;
}

function PushToStartControl({
  onPress,
  isBeamActive,
  prefersReducedMotion,
  tabIndex = 0,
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
      <div className="relative hero-dial flex items-center justify-center">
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
            stroke="var(--royal)"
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
          id="hero-get-app-cta"
          data-hero-cta="true"
          type="button"
          onClick={handleClick}
          tabIndex={tabIndex}
          aria-label={content.hero.startAriaLabel}
          className={`relative z-10 size-[79%] rounded-full hero-start hover:brightness-105 text-on-primary flex flex-col items-center justify-center gap-1 transition-transform duration-150 cursor-pointer pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
            isPressed ? 'scale-92' : 'active:scale-95'
          }`}
        >
          <Power className="w-6 h-6 stroke-[2]" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-tight leading-none">
            {content.hero.startLabel}
          </span>
        </button>
      </div>

      <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-secondary select-none">
        {content.hero.pushToStartLabel}
      </span>

      <button
        type="button"
        onClick={triggerDownloadPopover}
        tabIndex={tabIndex}
        className="inline-flex min-h-[44px] items-center px-3 text-sm font-medium text-royal gap-1.5 hover:text-primary cursor-pointer pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-lg"
      >
        <span className="underline underline-offset-4">{content.hero.downloadLinkLabel}</span>
        <ArrowRight aria-hidden="true" className="size-[1.2em]" />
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

  // Reduced-motion fallback: stacked studio hero + Ice Lavender Chapter Cards (normal scroll)
  if (prefersReducedMotion) {
    return (
      <>
        <section
          ref={heroSectionRef}
          id="hero"
          aria-label={content.hero.headline}
          className="hero-backdrop relative flex h-[100svh] flex-col overflow-hidden"
        >
          <HeroContent
            onPress={() => document.getElementById('features')?.scrollIntoView({ behavior: 'auto' })}
            isBeamActive={false}
            prefersReducedMotion
          />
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
          ? 'relative w-full h-[100svh] min-h-[100svh] overflow-hidden bg-background select-none'
          : 'relative w-full min-h-[100svh] overflow-x-clip bg-background'
      }
      aria-label={content.hero.headline}
    >
      <motion.div
        style={{
          scale: heroBgScale,
          opacity: heroBgOpacity,
          willChange: isHeroFeaturesAnimating ? 'transform, opacity' : 'auto',
        }}
        className="hero-backdrop absolute inset-0 pointer-events-none"
      />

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
        <HeroContent
          onPress={(origin) => onStartFeatures?.(origin)}
          isBeamActive={isHeroVisible && activeView === 'hero' && !isDissolving}
          prefersReducedMotion={false}
          tabIndex={activeView === 'hero' ? 0 : -1}
        />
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
