'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { QrCode, Smartphone, X } from 'lucide-react';
import { Button as MovingBorderButton } from '@/components/ui/moving-border';
import {
  APP_NAME,
  APP_STORE_URL,
  PLAY_STORE_URL,
  QR_IMAGE_SRC,
  content,
} from '@/lib/siteConfig';
import {
  OPEN_DOWNLOAD_EVENT,
  STAGE_CHANGE_EVENT,
  type StageChangeDetail,
} from '@/lib/downloadTrigger';

type MobileOS = 'ios' | 'android' | 'other';

function detectMobileOS(): MobileOS {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  return 'other';
}

function detectHoverCapable(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function AppleIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.67-.82 1.13-1.96.99-3.12-1.01.05-2.24.69-2.94 1.51-.62.72-1.16 1.88-1.02 3 .01 0 .07.01.12.01 1.05 0 2.18-.58 2.85-1.4z" />
    </svg>
  );
}

function PlayIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.609 1.814L13.793 12 3.61 22.186A2.25 2.25 0 0 1 3 20.625V3.375c0-.621.252-1.217.609-1.561z"
        fill="#00D2FF"
      />
      <path
        d="M17.18 8.613L13.793 12l3.387 3.387 3.83-2.176c1.08-.613 1.08-1.809 0-2.422l-3.83-2.176z"
        fill="#FFC107"
      />
      <path
        d="M13.793 12L3.609 1.814c.34-.34.82-.53 1.341-.234l12.23 6.945L13.793 12z"
        fill="#00E676"
      />
      <path
        d="M13.793 12l3.387 3.475-12.23 6.945c-.521.296-1.001.106-1.341-.234L13.793 12z"
        fill="#FF3D57"
      />
    </svg>
  );
}

const appStore = {
  name: 'App Store',
  ariaLabel: 'Download on the App Store',
  href: APP_STORE_URL,
  Icon: AppleIcon,
};
const playStore = {
  name: 'Google Play',
  ariaLabel: 'Get it on Google Play',
  href: PLAY_STORE_URL,
  Icon: PlayIcon,
};

function StorePills({ os, onSelect }: { os: MobileOS; onSelect?: () => void }) {
  const stores = os === 'android' ? [playStore, appStore] : [appStore, playStore];

  return (
    <div className="mt-4 flex w-full flex-col gap-3">
      {stores.map(({ name, ariaLabel, href, Icon }, index) => (
        <a
          key={name}
          href={href}
          target={href === '#' ? undefined : '_blank'}
          rel={href === '#' ? undefined : 'noopener noreferrer'}
          onClick={onSelect}
          aria-label={ariaLabel}
          className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border px-4 text-[15px] font-semibold transition-[background-color,filter,transform] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-safe:active:scale-[0.98] ${
            index === 0
              ? 'border-white/35 bg-linear-to-r from-[#7C4DFF] via-violet to-[#5E35D8] text-white shadow-[0_10px_24px_-6px_rgba(113,57,237,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] hover:brightness-105'
              : 'border-white/85 bg-white/45 text-indigo shadow-[0_8px_20px_-6px_rgba(72,32,168,0.10),inset_0_1px_1px_rgba(255,255,255,0.85)] ring-1 ring-lavender/30 backdrop-blur-md hover:bg-white/65'
          }`}
        >
          <Icon />
          {name}
        </a>
      ))}
    </div>
  );
}

const fabRim = 'bg-royal p-[2px] shadow-[0_12px_28px_-4px_rgba(113,57,237,0.45)] cursor-pointer motion-safe:transition-transform motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const fabBeam = 'bg-[radial-gradient(#A78BFA_40%,#7139ED_68%,transparent_80%)] opacity-100';
const fabCore = 'border-0 bg-indigo text-white backdrop-blur-none transition-colors hover:bg-[#231752]';

export function FloatingDownload() {
  const prefersReducedMotion = useReducedMotion();
  const [isHoverCapable, setIsHoverCapable] = useState<boolean>(detectHoverCapable);
  const [mobileOS] = useState<MobileOS>(detectMobileOS);
  const [isBottomVisible, setIsBottomVisible] = useState<boolean>(false);
  const [isHeroStageActive, setIsHeroStageActive] = useState<boolean>(
    () => (typeof window !== 'undefined' ? (window.__kalyaniLastStage?.activePage ?? 0) === 0 : true)
  );
  const [isHeroCtaIntersecting, setIsHeroCtaIntersecting] = useState<boolean>(true);

  // Desktop card state
  const [isDesktopOpen, setIsDesktopOpen] = useState(false);
  const desktopContainerRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mobile sheet state
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const sheetContainerRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // Listen for media query changes
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = (e: MediaQueryListEvent) => setIsHoverCapable(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const openFromExternalTrigger = useCallback(() => {
    if (detectHoverCapable()) {
      setIsDesktopOpen(true);
    } else {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      setIsSheetOpen(true);
    }
  }, []);

  // Track Hero CTA visibility & bottom download/footer visibility via IntersectionObserver
  useEffect(() => {
    const handleStageChange = (e: Event) => {
      const detail = (e as CustomEvent<StageChangeDetail>).detail;
      if (typeof detail?.activePage === 'number') {
        setIsHeroStageActive(detail.activePage === 0);
      }
    };
    window.addEventListener(STAGE_CHANGE_EVENT, handleStageChange);

    let heroObserver: IntersectionObserver | null = null;
    let bottomObserver: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== 'undefined') {
      // The reduced-motion fallback can replace the dial after hydration.
      const findDial = () => document.querySelector<HTMLElement>('[data-hero-cta="true"]');
      const dial = findDial();
      if (dial) {
        heroObserver = new IntersectionObserver(([entry], observer) => {
          if (!entry.target.isConnected) {
            observer.unobserve(entry.target);
            const replacement = findDial();
            if (replacement) observer.observe(replacement);
            return;
          }
          setIsHeroCtaIntersecting(entry.isIntersecting);
        }, { threshold: 0.05 });
        heroObserver.observe(dial);
      }

      const storeEl = document.getElementById('store-download');
      const footerEl = document.getElementById('site-footer');
      const bottomTargets = [storeEl, footerEl].filter((n): n is HTMLElement => Boolean(n));

      if (bottomTargets.length > 0) {
        const bottomSet = new Set<Element>();
        bottomObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                bottomSet.add(entry.target);
              } else {
                bottomSet.delete(entry.target);
              }
            });
            const visible = bottomSet.size > 0;
            setIsBottomVisible(visible);
            if (visible) {
              setIsDesktopOpen(false);
            }
          },
          { threshold: 0.05 }
        );
        bottomTargets.forEach((node) => bottomObserver?.observe(node));
      }
    }

    return () => {
      window.removeEventListener(STAGE_CHANGE_EVENT, handleStageChange);
      heroObserver?.disconnect();
      bottomObserver?.disconnect();
    };
  }, []);

  // Listen to shared trigger from Hero "Download app" link
  useEffect(() => {
    if (window.__kalyaniPendingDownloadOpen) {
      window.__kalyaniPendingDownloadOpen = false;
      queueMicrotask(openFromExternalTrigger);
    }

    const handleTrigger = () => {
      window.__kalyaniPendingDownloadOpen = false;
      openFromExternalTrigger();
    };

    window.addEventListener(OPEN_DOWNLOAD_EVENT, handleTrigger);
    return () => window.removeEventListener(OPEN_DOWNLOAD_EVENT, handleTrigger);
  }, [openFromExternalTrigger]);

  // Desktop: outside click & Esc
  useEffect(() => {
    if (!isDesktopOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (desktopContainerRef.current && !desktopContainerRef.current.contains(e.target as Node)) {
        setIsDesktopOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDesktopOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDesktopOpen]);

  const closeSheet = useCallback(() => {
    setIsSheetOpen(false);
    requestAnimationFrame(() => {
      (lastFocusedRef.current || mobileTriggerRef.current)?.focus();
    });
  }, []);

  // Mobile sheet: Esc + focus container
  useEffect(() => {
    if (!isSheetOpen) return;

    requestAnimationFrame(() => {
      sheetContainerRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSheet();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSheetOpen, closeSheet]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const handleDesktopMouseEnter = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setIsDesktopOpen(true);
  };

  const handleDesktopMouseLeave = () => {
    hoverTimerRef.current = setTimeout(() => {
      setIsDesktopOpen(false);
    }, 160);
  };

  const handleDesktopBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!desktopContainerRef.current?.contains(e.relatedTarget as Node)) {
      setIsDesktopOpen(false);
    }
  };

  // Hidden while hero CTA is visible (hero stage active & intersecting), or at bottom download/footer
  const isHeroCtaBlocking = isHeroStageActive && isHeroCtaIntersecting;
  const showFloatingTrigger = !isHeroCtaBlocking && !isBottomVisible;

  if (isHoverCapable) {
    const isContainerVisible = showFloatingTrigger || isDesktopOpen;

    return (
      <div
        ref={desktopContainerRef}
        onMouseEnter={handleDesktopMouseEnter}
        onMouseLeave={handleDesktopMouseLeave}
        onFocus={(event) => {
          if (event.target.matches(':focus-visible')) setIsDesktopOpen(true);
        }}
        onBlur={handleDesktopBlur}
        aria-hidden={!isContainerVisible}
        inert={!isContainerVisible ? true : undefined}
        className={`fixed bottom-6 right-6 z-50 flex flex-col-reverse items-end transition-[opacity,transform] ${prefersReducedMotion ? 'duration-0' : 'duration-200'
          } ${isContainerVisible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
      >
        {showFloatingTrigger && (
          <div className="group flex items-center">
            <span
              aria-hidden="true"
              className="pointer-events-none mr-3 select-none rounded-full border border-white/90 bg-white/75 px-4 py-2 text-sm font-medium whitespace-nowrap text-indigo opacity-0 shadow-[0_8px_20px_-6px_rgba(72,32,168,0.15)] backdrop-blur-md motion-safe:transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
            >
              Scan QR
            </span>

            <MovingBorderButton
              type="button"
              onClick={() => setIsDesktopOpen((prev) => !prev)}
              tabIndex={showFloatingTrigger ? 0 : -1}
              aria-label={`Scan QR to download ${APP_NAME}`}
              aria-expanded={isDesktopOpen}
              aria-controls="desktop-download-card"
              borderRadius="9999px"
              rx="50%"
              ry="50%"
              duration={2800}
              paused={!showFloatingTrigger || isDesktopOpen}
              containerClassName={`${fabRim} size-14 motion-safe:hover:scale-105`}
              borderClassName={`${fabBeam} size-14`}
              className={`${fabCore}`}
            >
              <QrCode className="w-6 h-6" aria-hidden="true" />
            </MovingBorderButton>
          </div>
        )}

        <AnimatePresence>
          {isDesktopOpen && (
            <motion.div
              id="desktop-download-card"
              role="region"
              aria-label={`Download ${APP_NAME}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mb-3 flex w-[280px] origin-bottom-right flex-col items-center rounded-[24px] border border-white/85 bg-linear-to-br from-white/70 via-[#F5F1FF]/55 to-[#E4DAFF]/50 p-5 text-center shadow-[0_24px_60px_-12px_rgba(72,32,168,0.22),inset_0_1px_1px_rgba(255,255,255,0.9)] ring-1 ring-white/40 backdrop-blur-2xl sm:w-[296px]"
            >
              <div className="size-32 rounded-[18px] bg-white p-2.5 shadow-[0_10px_28px_-6px_rgba(22,14,53,0.12)]">
                <Image
                  src={QR_IMAGE_SRC}
                  alt={`QR code to download ${APP_NAME}`}
                  width={108}
                  height={108}
                />
              </div>
              <p className="mt-3 text-sm font-medium text-indigo">
                {content.downloadBlock.qrLabel}
              </p>
              <StorePills os={mobileOS} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Floating "Get App" Pill (hidden on Hero and at bottom Download/Footer) */}
      <div
        aria-hidden={!showFloatingTrigger}
        inert={!showFloatingTrigger ? true : undefined}
        className={`fixed bottom-4 right-4 z-50 transition-[opacity,transform] ${prefersReducedMotion ? 'duration-0' : 'duration-200'
          } ${showFloatingTrigger
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
      >
        <MovingBorderButton
          ref={mobileTriggerRef}
          type="button"
          onClick={() => {
            lastFocusedRef.current = document.activeElement as HTMLElement | null;
            setIsSheetOpen(true);
          }}
          tabIndex={showFloatingTrigger ? 0 : -1}
          aria-label="Get App"
          aria-expanded={isSheetOpen}
          aria-controls="mobile-download-sheet"
          borderRadius="9999px"
          rx="22"
          ry="22"
          duration={3000}
          paused={!showFloatingTrigger || isSheetOpen}
          containerClassName={`${fabRim} h-11 w-auto`}
          borderClassName={`${fabBeam} size-16`}
          className={`${fabCore} gap-2 px-4 text-sm font-medium whitespace-nowrap`}
        >
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Get App</span>
        </MovingBorderButton>
      </div>

      {/* Mobile Bottom Sheet (OS-matched store buttons only, no QR) */}
      <AnimatePresence>
        {isSheetOpen && (
          <div className="fixed inset-0 z-[90] flex items-end justify-center">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
              onClick={closeSheet}
              aria-hidden="true"
              className="fixed inset-0 bg-indigo/25 touch-none"
            />

            <motion.div
              ref={sheetContainerRef}
              id="mobile-download-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-sheet-title"
              tabIndex={-1}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-md rounded-t-[28px] border-t border-white/90 bg-linear-to-b from-white/85 via-[#F5F1FF]/80 to-[#E8DFFF]/85 px-5 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))] shadow-[0_-20px_50px_-12px_rgba(72,32,168,0.22)] backdrop-blur-2xl focus:outline-none"
            >
              <div className="w-10 h-1 rounded-full bg-indigo/20 mx-auto mb-4" aria-hidden="true" />

              <div className="flex items-start justify-between gap-3">
                <div className="text-left">
                  <h2 id="mobile-sheet-title" className="text-base font-semibold text-foreground">
                    {APP_NAME}
                  </h2>
                  <p className="mt-0.5 text-sm text-secondary">Choose your store to download</p>
                </div>

                <button
                  type="button"
                  onClick={closeSheet}
                  aria-label="Close download sheet"
                  className="w-11 h-11 rounded-full bg-white/65 hover:bg-white border border-white/85 text-indigo flex items-center justify-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <StorePills os={mobileOS} onSelect={closeSheet} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
