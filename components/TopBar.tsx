'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Smartphone, ChevronDown, ArrowUpRight } from 'lucide-react';
import { APP_NAME, APP_STORE_URL, PLAY_STORE_URL } from '@/lib/siteConfig';

function AppleLogoIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.67-.82 1.13-1.96.99-3.12-1.01.05-2.24.69-2.94 1.51-.62.72-1.16 1.88-1.02 3 .01 0 .07.01.12.01 1.05 0 2.18-.58 2.85-1.4z" />
    </svg>
  );
}

function GooglePlayIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.609 1.814L13.793 12 3.61 22.186A2.25 2.25 0 0 1 3 20.625V3.375c0-.621.252-1.217.609-1.561z"
        fill="#2196F3"
      />
      <path
        d="M17.18 8.613L13.793 12l3.387 3.387 3.83-2.176c1.08-.613 1.08-1.809 0-2.422l-3.83-2.176z"
        fill="#FFC107"
      />
      <path
        d="M13.793 12L3.609 1.814c.34-.34.82-.53 1.341-.234l12.23 6.945L13.793 12z"
        fill="#4CAF50"
      />
      <path
        d="M13.793 12l3.387 3.475-12.23 6.945c-.521.296-1.001.106-1.341-.234L13.793 12z"
        fill="#F44336"
      />
    </svg>
  );
}

export function TopBar() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  return (
    <header className="relative z-30 w-full shrink-0 bg-transparent border-b border-foreground/8">
      <div className="max-w-[1512px] mx-auto w-[87%] md:w-[87%] py-2 md:py-[min(1.5vw,24px)] flex items-center justify-between gap-3">
        <Link
          href="/"
          aria-label={`${APP_NAME} home`}
          className="flex items-center min-h-[44px] shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-lg"
        >
          <div className="relative h-9 w-20 sm:h-11 sm:w-28 md:w-32">
            <Image
              src="/assets/logos/kalyani-motors.png"
              alt="Kalyani Motors"
              fill
              priority
              className="object-contain object-left"
              sizes="(max-width: 640px) 96px, 184px"
            />
          </div>
        </Link>

        <div className="flex items-center gap-4 md:gap-5 shrink-0">
          {/* Desktop-only Get App dropdown (no Get App button in header on mobile) */}
          <div
            ref={containerRef}
            className="relative hidden md:block"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-expanded={isOpen}
              aria-haspopup="true"
              className="hidden md:inline-flex items-center justify-center gap-2.5 px-5 lg:px-6 min-h-[44px] lg:min-h-[52px] text-sm font-medium tracking-tight text-on-primary bg-linear-to-r from-primary to-[#5B35D5] shadow-[0_8px_20px_-6px_rgba(113,57,237,0.5)] hover:brightness-95 rounded-full transition-transform duration-150 active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Smartphone className="w-3.5 h-3.5 text-on-primary shrink-0" aria-hidden="true" />
              <span>Get App</span>
              <ChevronDown
                aria-hidden="true"
                className={`w-3.5 h-3.5 text-on-primary transition-transform duration-200 shrink-0 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 top-full mt-2 w-60 sm:w-64 bg-surface border border-hairline rounded-[16px] p-2 z-[70] flex flex-col gap-1"
                >
                  <div className="absolute -top-2 left-0 right-0 h-2" />

                  <a
                    href={APP_STORE_URL}
                    target={APP_STORE_URL === '#' ? undefined : '_blank'}
                    rel={APP_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between p-2.5 min-h-[44px] rounded-xl hover:bg-background transition-colors group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-background flex items-center justify-center text-foreground group-hover:bg-hairline group-hover:text-foreground transition-colors duration-200 shrink-0">
                        <AppleLogoIcon className="w-5 h-5 fill-current" />
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="text-[10px] font-medium text-secondary leading-none">
                          Download on the
                        </span>
                        <span className="text-xs font-semibold text-foreground leading-tight mt-0.5">
                          App Store
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-secondary group-hover:text-foreground transition-colors shrink-0" />
                  </a>

                  <a
                    href={PLAY_STORE_URL}
                    target={PLAY_STORE_URL === '#' ? undefined : '_blank'}
                    rel={PLAY_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between p-2.5 min-h-[44px] rounded-xl hover:bg-background transition-colors group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-background flex items-center justify-center group-hover:bg-hairline transition-colors duration-200 shrink-0">
                        <GooglePlayIcon className="w-5 h-5 shrink-0" />
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="text-[10px] font-medium text-secondary leading-none uppercase tracking-wide">
                          Get it on
                        </span>
                        <span className="text-xs font-semibold text-foreground leading-tight mt-0.5">
                          Google Play
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-secondary group-hover:text-foreground transition-colors shrink-0" />
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="h-5 md:h-7 w-px bg-foreground/15" aria-hidden="true" />

          <div className="flex flex-col items-end shrink-0">
            <div className="relative h-4 w-24 sm:h-5 sm:w-32 md:w-[min(13vw,184px)] md:min-w-32">
              <Image
                src="/assets/logos/maruti-suzuki.png"
                alt="Maruti Suzuki"
                fill
                priority
                className="object-contain object-right"
                sizes="(max-width: 640px) 96px, 184px"
              />
            </div>
            <span className="mt-0.5 text-[8px] sm:text-[10px] lg:text-[12px] font-medium tracking-[0.06em] uppercase text-foreground leading-none">
              Authorised Dealer
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
