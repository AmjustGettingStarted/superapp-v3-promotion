'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { QrCode, Smartphone, X } from 'lucide-react';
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

export function FloatingDownload() {
  const prefersReducedMotion = useReducedMotion();
  const [isHoverCapable, setIsHoverCapable] = useState<boolean>(detectHoverCapable);
  const [mobileOS] = useState<MobileOS>(detectMobileOS);
  const [isDarkPage, setIsDarkPage] = useState<boolean>(
    () => (typeof window !== 'undefined' ? Boolean(window.__kalyaniLastStage?.isDarkPage) : false)
  );
  const [isPastHero, setIsPastHero] = useState<boolean>(
    () => (typeof window !== 'undefined' ? (window.__kalyaniLastStage?.activePage ?? 0) >= 1 : false)
  );

  // Desktop card state
  const [isDesktopOpen, setIsDesktopOpen] = useState(false);
  const [showInitialQrHint, setShowInitialQrHint] = useState(false);
  const desktopContainerRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mobile sheet state
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const sheetContainerRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // Listen for media query changes (e.g., tablet keyboard/mouse attach or DevTools toggle)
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

  // Track stage changes & Hero CTA visibility so mobile "Get App" stays hidden until scrolled past Hero
  useEffect(() => {
    const handleStageChange = (e: Event) => {
      const detail = (e as CustomEvent<StageChangeDetail>).detail;
      if (typeof detail?.activePage === 'number') {
        setIsPastHero(detail.activePage >= 1);
      }
      if (typeof detail?.isDarkPage === 'boolean') {
        setIsDarkPage(detail.isDarkPage);
        if (detail.isDarkPage) {
          setIsDesktopOpen(false);
        }
      }
    };
    window.addEventListener(STAGE_CHANGE_EVENT, handleStageChange);

    let heroObserver: IntersectionObserver | null = null;
    let darkObserver: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== 'undefined') {
      const heroCtaEl = document.getElementById('hero-get-app-cta');
      if (heroCtaEl && prefersReducedMotion) {
        heroObserver = new IntersectionObserver(
          (entries) => {
            const inView = entries[0]?.isIntersecting ?? true;
            setIsPastHero(!inView);
          },
          { threshold: 0.1 }
        );
        heroObserver.observe(heroCtaEl);
      }

      if (prefersReducedMotion) {
        const darkEl =
          document.getElementById('download-section') || document.getElementById('store-download');
        if (darkEl) {
          darkObserver = new IntersectionObserver(
            (entries) => {
              const visible = entries[0]?.isIntersecting ?? false;
              setIsDarkPage(visible);
              if (visible) {
                setIsDesktopOpen(false);
              }
            },
            { threshold: 0.1 }
          );
          darkObserver.observe(darkEl);
        }
      }
    }

    return () => {
      window.removeEventListener(STAGE_CHANGE_EVENT, handleStageChange);
      heroObserver?.disconnect();
      darkObserver?.disconnect();
    };
  }, [prefersReducedMotion]);

  // Listen to shared trigger from Hero "Get App" CTA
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

  // Mobile sheet: Esc + focus sheet container (not inner buttons) on open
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

  // Show "Scan QR" pill after 0.8s delay, keep for 3.5s, then fade/slide out
  useEffect(() => {
    if (!isHoverCapable) return;
    const showTimer = setTimeout(() => {
      setShowInitialQrHint(true);
    }, 800);
    const hideTimer = setTimeout(() => {
      setShowInitialQrHint(false);
    }, 4300);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [isHoverCapable]);

  const handleDesktopMouseEnter = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setShowInitialQrHint(false);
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

  const stores =
    mobileOS === 'android'
      ? [
          {
            id: 'play',
            label: 'Get it on Google Play',
            badgeSrc: '/assets/play-store-badge.svg',
            href: PLAY_STORE_URL,
            highlighted: true,
            hint: 'Recommended for Android',
          },
          {
            id: 'appstore',
            label: 'Download on the App Store',
            badgeSrc: '/assets/app-store-badge.svg',
            href: APP_STORE_URL,
            highlighted: false,
            hint: null,
          },
        ]
      : [
          {
            id: 'appstore',
            label: 'Download on the App Store',
            badgeSrc: '/assets/app-store-badge.svg',
            href: APP_STORE_URL,
            highlighted: mobileOS === 'ios',
            hint: mobileOS === 'ios' ? 'Recommended for iPhone' : null,
          },
          {
            id: 'play',
            label: 'Get it on Google Play',
            badgeSrc: '/assets/play-store-badge.svg',
            href: PLAY_STORE_URL,
            highlighted: false,
            hint: null,
          },
        ];

  if (isHoverCapable) {
    const isHiddenOnDownloadSection = isDarkPage;

    return (
      <div
        ref={desktopContainerRef}
        onMouseEnter={handleDesktopMouseEnter}
        onMouseLeave={handleDesktopMouseLeave}
        onFocus={() => !isHiddenOnDownloadSection && setIsDesktopOpen(true)}
        onBlur={handleDesktopBlur}
        aria-hidden={isHiddenOnDownloadSection}
        inert={isHiddenOnDownloadSection ? true : undefined}
        className={`fixed bottom-6 right-6 z-50 flex flex-col items-end transition-[opacity,transform] ${
          prefersReducedMotion ? 'duration-0' : 'duration-200'
        } ${
          isHiddenOnDownloadSection
            ? 'opacity-0 translate-y-4 pointer-events-none'
            : 'opacity-100 translate-y-0 pointer-events-auto'
        }`}
      >
        <AnimatePresence>
          {isDesktopOpen && (
            <motion.div
              id="desktop-download-card"
              role="region"
              aria-label={`Download ${APP_NAME}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.94 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mb-3 w-64 origin-bottom-right rounded-2xl bg-white border border-slate-200/90 shadow-[0_16px_40px_rgba(15,23,42,0.16)] p-4 flex flex-col items-center text-center"
            >
              <div className="relative w-28 h-28 rounded-xl bg-slate-50 border border-slate-100 p-1.5">
                <Image
                  src={QR_IMAGE_SRC}
                  alt={`QR code to download ${APP_NAME}`}
                  fill
                  loading="lazy"
                  className="object-contain p-1"
                  sizes="112px"
                />
              </div>
              <p className="mt-2.5 text-xs font-bold text-slate-900">
                {content.downloadBlock.qrLabel}
              </p>

              <div className="mt-3 w-full flex flex-col gap-2">
                <a
                  href={APP_STORE_URL}
                  target={APP_STORE_URL === '#' ? undefined : '_blank'}
                  rel={APP_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
                  aria-label="Download on the App Store"
                  className="relative h-11 w-full hover:opacity-90 active:scale-[0.98] transition-transform rounded-lg overflow-hidden"
                >
                  <Image
                    src="/assets/app-store-badge.svg"
                    alt="Download on the App Store"
                    fill
                    className="object-contain"
                    sizes="192px"
                  />
                </a>
                <a
                  href={PLAY_STORE_URL}
                  target={PLAY_STORE_URL === '#' ? undefined : '_blank'}
                  rel={PLAY_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
                  aria-label="Get it on Google Play"
                  className="relative h-11 w-full hover:opacity-90 active:scale-[0.98] transition-transform rounded-lg overflow-hidden"
                >
                  <Image
                    src="/assets/play-store-badge.svg"
                    alt="Get it on Google Play"
                    fill
                    className="object-contain"
                    sizes="192px"
                  />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="group flex items-center">
          {/* Temporary initial reveal (0.8s delay -> 3.5s) + desktop hover reveal */}
          <span
            aria-hidden="true"
            className={`mr-3 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap bg-[#11131F] text-white border border-white/15 shadow-lg pointer-events-none select-none transition-[opacity,transform] duration-300 ${
              showInitialQrHint
                ? 'opacity-100 translate-x-0'
                : 'opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'
            }`}
          >
            Scan QR
          </span>

          {/* Continuous float + purple pulse ring running unconditionally */}
          <div
            className="relative w-16 h-16 rounded-full"
            style={{ animation: 'qrFloat 2.4s ease-in-out infinite' }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                backgroundColor: '#7C3AED',
                animation: 'qrRipple 2.4s cubic-bezier(0, 0, 0.2, 1) infinite',
              }}
            />

            <button
              type="button"
              onClick={() => {
                setShowInitialQrHint(false);
                setIsDesktopOpen((prev) => !prev);
              }}
              tabIndex={isHiddenOnDownloadSection ? -1 : 0}
              aria-label={`Download ${APP_NAME}`}
              aria-expanded={isDesktopOpen}
              aria-controls="desktop-download-card"
              className="relative w-16 h-16 rounded-full bg-slate-900 hover:bg-purple-700 text-white shadow-xl shadow-slate-950/30 ring-1 ring-white/15 flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <QrCode className="w-7 h-7" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const showMobileFloater = isPastHero && !isDarkPage;

  return (
    <>
      {/* Mobile Floating "Get App" Pill (visible only after Hero and before bottom Download/Footer) */}
      <div
        aria-hidden={!showMobileFloater}
        inert={!showMobileFloater ? true : undefined}
        className={`fixed bottom-4 right-4 z-50 transition-[opacity,transform] ${
          prefersReducedMotion ? 'duration-0' : 'duration-200'
        } ${
          showMobileFloater
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <button
          ref={mobileTriggerRef}
          type="button"
          onClick={() => {
            lastFocusedRef.current = document.activeElement as HTMLElement | null;
            setIsSheetOpen(true);
          }}
          tabIndex={showMobileFloater ? 0 : -1}
          aria-label="Get App"
          aria-expanded={isSheetOpen}
          aria-controls="mobile-download-sheet"
          className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-full bg-purple-700 hover:bg-purple-800 text-white text-sm font-bold shadow-lg shadow-purple-950/25 active:scale-95 transition-transform duration-150 cursor-pointer"
        >
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Get App</span>
        </button>
      </div>

      {/* Mobile Bottom Sheet */}
      <AnimatePresence>
        {isSheetOpen && (
          <div className="fixed inset-0 z-[90] flex items-end justify-center">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
              onClick={closeSheet}
              aria-hidden="true"
              className="fixed inset-0 bg-black/50"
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
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: '100%' }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-md rounded-t-3xl bg-white border-t border-slate-200 px-5 pt-4 pb-8 shadow-2xl focus:outline-none"
            >
              <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-3" aria-hidden="true" />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 id="mobile-sheet-title" className="text-base font-black text-slate-900">
                    {APP_NAME}
                  </h2>
                  <p className="text-xs text-slate-500">Choose your store to download</p>
                </div>

                <button
                  type="button"
                  onClick={closeSheet}
                  aria-label="Close download sheet"
                  className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600/50 focus-visible:ring-offset-2"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Clean centered 2-column store CTAs */}
              <div className="mt-5 grid grid-cols-2 gap-3 w-full">
                {stores.map((store) => (
                  <a
                    key={store.id}
                    href={store.href}
                    target={store.href === '#' ? undefined : '_blank'}
                    rel={store.href === '#' ? undefined : 'noopener noreferrer'}
                    onClick={closeSheet}
                    aria-label={store.label}
                    className="w-full flex items-center justify-center gap-2.5 px-3 py-3 min-h-[56px] rounded-2xl bg-slate-950 hover:bg-slate-900 text-white transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600/50 focus-visible:ring-offset-2"
                  >
                    {store.id === 'appstore' ? (
                      <svg
                        className="w-6 h-6 text-white shrink-0"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.67-.82 1.13-1.96.99-3.12-1.01.05-2.24.69-2.94 1.51-.62.72-1.16 1.88-1.02 3 .01 0 .07.01.12.01 1.05 0 2.18-.58 2.85-1.4z" />
                      </svg>
                    ) : (
                      <svg
                        className="w-6 h-6 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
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
                    )}

                    <span className="flex flex-col text-left leading-tight">
                      <span className="text-[10px] font-medium text-slate-300 leading-none">
                        {store.id === 'appstore' ? 'Download on the' : 'GET IT ON'}
                      </span>
                      <span className="text-sm font-bold text-white leading-tight mt-0.5">
                        {store.id === 'appstore' ? 'App Store' : 'Google Play'}
                      </span>
                    </span>
                  </a>
                ))}
              </div>

              {/* Divider + Centered QR Code Card */}
              <div className="border-t border-slate-100 my-4" />

              <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center justify-center">
                <div className="relative w-32 h-32 rounded-xl bg-white p-2 border border-slate-100 shadow-xs">
                  <Image
                    src={QR_IMAGE_SRC}
                    alt={`QR code to download ${APP_NAME}`}
                    fill
                    loading="lazy"
                    className="object-contain p-1.5"
                    sizes="128px"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2 font-medium">
                  Scan with camera to download
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
