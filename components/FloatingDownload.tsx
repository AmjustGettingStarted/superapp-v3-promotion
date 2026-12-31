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
      const heroCtaNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-cta="true"]'));
      if (heroCtaNodes.length > 0) {
        const visibleSet = new Set<Element>();
        heroObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const rect = entry.boundingClientRect;
              const isRendered = rect.width > 0 && rect.height > 0;
              if (entry.isIntersecting && isRendered) {
                visibleSet.add(entry.target);
              } else {
                visibleSet.delete(entry.target);
              }
            });
            setIsHeroCtaIntersecting(visibleSet.size > 0);
          },
          { threshold: 0.05 }
        );
        heroCtaNodes.forEach((node) => heroObserver?.observe(node));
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

  const stores =
    mobileOS === 'android'
      ? [
        {
          id: 'play' as const,
          eyebrow: 'GET IT ON',
          name: 'Google Play',
          ariaLabel: 'Get it on Google Play',
          href: PLAY_STORE_URL,
          isPrimary: true,
        },
        {
          id: 'appstore' as const,
          eyebrow: 'DOWNLOAD ON THE',
          name: 'App Store',
          ariaLabel: 'Download on the App Store',
          href: APP_STORE_URL,
          isPrimary: false,
        },
      ]
      : [
        {
          id: 'appstore' as const,
          eyebrow: 'DOWNLOAD ON THE',
          name: 'App Store',
          ariaLabel: 'Download on the App Store',
          href: APP_STORE_URL,
          isPrimary: true,
        },
        {
          id: 'play' as const,
          eyebrow: 'GET IT ON',
          name: 'Google Play',
          ariaLabel: 'Get it on Google Play',
          href: PLAY_STORE_URL,
          isPrimary: false,
        },
      ];

  if (isHoverCapable) {
    const isContainerVisible = showFloatingTrigger || isDesktopOpen;

    return (
      <div
        ref={desktopContainerRef}
        onMouseEnter={handleDesktopMouseEnter}
        onMouseLeave={handleDesktopMouseLeave}
        onFocus={() => showFloatingTrigger && setIsDesktopOpen(true)}
        onBlur={handleDesktopBlur}
        aria-hidden={!isContainerVisible}
        inert={!isContainerVisible ? true : undefined}
        className={`fixed bottom-6 right-6 z-50 flex flex-col items-end transition-[opacity,transform] ${prefersReducedMotion ? 'duration-0' : 'duration-200'
          } ${isContainerVisible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
      >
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
              className="mb-3 w-64 origin-bottom-right rounded-[16px] bg-surface backdrop-blur-xl border border-hairline p-4 flex flex-col items-center text-center"
            >
              <div className="relative w-28 h-28 rounded-[12px] bg-qr border border-hairline p-2">
                <Image
                  src={QR_IMAGE_SRC}
                  alt={`QR code to download ${APP_NAME}`}
                  fill
                  loading="lazy"
                  className="object-contain p-1.5"
                  sizes="112px"
                />
              </div>
              <p className="mt-2.5 text-xs font-semibold text-foreground">
                {content.downloadBlock.qrLabel}
              </p>

              <div className="mt-3 w-full flex flex-col gap-2">
                <a
                  href={APP_STORE_URL}
                  target={APP_STORE_URL === '#' ? undefined : '_blank'}
                  rel={APP_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
                  aria-label="Download on the App Store"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full rounded-full bg-primary hover:bg-primary-hover text-on-primary text-xs font-medium px-4 transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <AppleIcon className="w-4 h-4 shrink-0" />
                  <span>App Store</span>
                </a>
                <a
                  href={PLAY_STORE_URL}
                  target={PLAY_STORE_URL === '#' ? undefined : '_blank'}
                  rel={PLAY_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
                  aria-label="Get it on Google Play"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full rounded-full bg-background hover:bg-hairline border border-divider text-foreground text-xs font-medium px-4 transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <PlayIcon className="w-4 h-4 shrink-0" />
                  <span>Google Play</span>
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {showFloatingTrigger && (
          <div className="group flex items-center">
            <span
              aria-hidden="true"
              className="mr-3 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap bg-background text-foreground border border-hairline pointer-events-none select-none opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-200"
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
              containerClassName="h-14 w-14 bg-indigo p-[1.5px] transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              borderClassName="h-14 w-14 opacity-100"
              className="border-0 bg-royal hover:bg-indigo text-on-primary backdrop-blur-none"
            >
              <QrCode className="w-6 h-6" aria-hidden="true" />
            </MovingBorderButton>
          </div>
        )}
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
          containerClassName="h-11 w-auto bg-indigo p-[1.5px] active:scale-95 transition-transform duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          borderClassName="h-16 w-16 opacity-100"
          className="gap-2 border-0 bg-royal hover:bg-indigo px-4 text-on-primary text-sm font-medium whitespace-nowrap backdrop-blur-none"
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
              className="fixed inset-0 bg-indigo/60"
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
              className="relative z-10 w-full max-w-md rounded-t-[20px] bg-background backdrop-blur-xl border-t border-hairline px-5 pt-4 pb-8 focus:outline-none"
            >
              <div className="w-10 h-1 rounded-full bg-secondary mx-auto mb-4" aria-hidden="true" />

              <div className="flex items-start justify-between gap-3">
                <div className="text-left">
                  <h2 id="mobile-sheet-title" className="text-base font-[540] text-foreground">
                    {APP_NAME}
                  </h2>
                  <p className="mt-0.5 text-sm text-secondary">Choose your store to download</p>
                </div>

                <button
                  type="button"
                  onClick={closeSheet}
                  aria-label="Close download sheet"
                  className="w-11 h-11 rounded-full bg-background hover:bg-hairline border border-divider text-foreground flex items-center justify-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 flex flex-col gap-3 w-full">
                {stores.map((store) => (
                  <a
                    key={store.id}
                    href={store.href}
                    target={store.href === '#' ? undefined : '_blank'}
                    rel={store.href === '#' ? undefined : 'noopener noreferrer'}
                    onClick={closeSheet}
                    aria-label={store.ariaLabel}
                    className={`w-full flex items-center justify-center gap-3 px-4 min-h-[52px] rounded-full transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background ${store.isPrimary
                      ? 'bg-primary hover:bg-primary-hover text-on-primary'
                      : 'bg-background hover:bg-hairline border border-divider text-foreground'
                      }`}
                  >
                    {store.id === 'appstore' ? (
                      <AppleIcon
                        className={`w-5 h-5 shrink-0 ${store.isPrimary ? 'text-on-primary' : 'text-foreground'
                          }`}
                      />
                    ) : (
                      <PlayIcon className="w-5 h-5 shrink-0" />
                    )}

                    <span className="flex flex-col text-left leading-tight">
                      <span
                        className={`text-[10px] font-medium leading-none ${store.isPrimary ? 'text-on-primary' : 'text-secondary'
                          }`}
                      >
                        {store.eyebrow}
                      </span>
                      <span className="text-sm font-semibold leading-tight mt-0.5">
                        {store.name}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
