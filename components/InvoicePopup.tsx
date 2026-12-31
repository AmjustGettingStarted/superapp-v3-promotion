'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { Check, Clock, Download, X } from 'lucide-react';
import { Button as MovingBorderButton } from '@/components/ui/moving-border';
import { APP_NAME, QR_IMAGE_SRC, content, siteConfig } from '@/lib/siteConfig';

function ModalAppleIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.67-.82 1.13-1.96.99-3.12-1.01.05-2.24.69-2.94 1.51-.62.72-1.16 1.88-1.02 3 .01 0 .07.01.12.01 1.05 0 2.18-.58 2.85-1.4z" />
    </svg>
  );
}

function ModalGooglePlayIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3.609 1.814L13.793 12 3.61 22.186A2.25 2.25 0 0 1 3 20.625V3.375c0-.621.252-1.217.609-1.561z" fill="#00D2FF" />
      <path d="M17.18 8.613L13.793 12l3.387 3.387 3.83-2.176c1.08-.613 1.08-1.809 0-2.422l-3.83-2.176z" fill="#FFC107" />
      <path d="M13.793 12L3.609 1.814c.34-.34.82-.53 1.341-.234l12.23 6.945L13.793 12z" fill="#00E676" />
      <path d="M13.793 12l3.387 3.475-12.23 6.945c-.521.296-1.001.106-1.341-.234L13.793 12z" fill="#FF3D57" />
    </svg>
  );
}

type Platform = 'ios' | 'android' | 'other';

const extProps = (url: string) =>
  url === '#' ? {} : { target: '_blank', rel: 'noopener noreferrer' };

interface InvoicePopupProps {
  invoiceUrl: string;
  customerName?: string;
}

const emptySubscribe = () => () => { };
function getClientPlatform(): Platform {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}

export function InvoicePopup({ invoiceUrl }: InvoicePopupProps) {
  const [isOpen, setIsOpen] = useState(true);
  const platform = useSyncExternalStore<Platform>(emptySubscribe, getClientPlatform, () => 'other');
  const modalRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const triggerDownload = useCallback(() => {
    try {
      const link = document.createElement('a');
      link.href = invoiceUrl;
      link.download = 'Kalyani_Motors_Invoice.pdf';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      window.open(invoiceUrl, '_blank');
    }
  }, [invoiceUrl]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.dataset.popupOpen = '';
      modalRef.current?.focus({ preventScroll: true });
    } else {
      document.body.style.overflow = '';
      delete document.documentElement.dataset.popupOpen;
    }
    return () => {
      document.body.style.overflow = '';
      delete document.documentElement.dataset.popupOpen;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const copy = content.invoicePopup;
  const stores = {
    apple: {
      name: copy.appStoreName,
      label: copy.appStoreLabel,
      url: siteConfig.APP_STORE_URL,
      Icon: ModalAppleIcon,
    },
    play: {
      name: copy.playStoreName,
      label: copy.playStoreLabel,
      url: siteConfig.PLAY_STORE_URL,
      Icon: ModalGooglePlayIcon,
    },
  };
  const order = platform === 'android' ? ['play', 'apple'] : ['apple', 'play'];
  const primary = stores[order[0] as 'apple' | 'play'];
  const secondary = stores[order[1] as 'apple' | 'play'];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-headline"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-indigo/60 backdrop-blur-xl px-4"
      style={{
        paddingTop: 'max(16px, env(safe-area-inset-top))',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
      }}
    >
      {/* ref wraps BOTH the card and the standalone download pill (12px gap) */}
      <div
        ref={modalRef}
        tabIndex={-1}
        className="flex w-full max-w-[380px] flex-col items-center gap-3 overflow-y-auto overscroll-contain focus:outline-none"
        style={{
          maxHeight: 'calc(100dvh - max(32px, env(safe-area-inset-top) + env(safe-area-inset-bottom)))',
        }}
      >
        {/* Card: flat layered "pocket" (lavender panel behind curved ice sheet) */}
        <div className="relative w-full shrink-0">
          {/* Back lavender panel */}
          <div className="relative z-0 mx-[6%] h-[206px] overflow-hidden rounded-t-[24px] bg-lavender border-x border-t border-hairline">
            <span className="absolute left-4 top-4 h-6 w-24">
              <Image
                src="/assets/logos/kalyani-motors.png"
                alt="Kalyani Motors"
                fill
                className="object-contain object-left"
                sizes="96px"
                priority
              />
            </span>

            {/* Top-right Close X (>=44px tap area, 36px light circle + indigo X) */}
            <button
              type="button"
              onClick={handleClose}
              aria-label={copy.closeLabel}
              className="absolute right-2 top-2 z-20 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background border border-hairline text-foreground hover:bg-hairline transition-colors">
                <X className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>

            {/* App screenshot peeking out of the pocket, kept below header row */}
            <div className="absolute bottom-0 left-1/2 h-[142px] w-[92px] -translate-x-1/2 overflow-hidden rounded-t-[16px] border border-hairline bg-surface">
              <Image
                src="/assets/screens/img3.png"
                alt="Kalyani Motors Super App preview"
                fill
                className="object-cover object-top"
                sizes="92px"
                priority
              />
            </div>
          </div>

          {/* Front pocket with flat curved top edge */}
          <div className="relative z-10 -mt-8 rounded-b-[24px] bg-background border-x border-b border-hairline px-5 sm:px-6 pb-4 pt-3 text-left">
            <span aria-hidden="true" className="absolute -top-8 left-0 h-8 w-[20%] rounded-tl-[20px] bg-lavender border-l border-hairline" />
            <span aria-hidden="true" className="absolute -top-8 right-0 h-8 w-[20%] rounded-tr-[20px] bg-lavender border-r border-hairline" />
            <svg
              className="absolute left-0 -top-[26px] h-7 w-full"
              viewBox="0 0 360 28"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 28 C 100 2 260 2 360 28 Z" fill="var(--background)" />
            </svg>

            {/* Small status chip above headline */}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-download px-2.5 py-1 text-xs font-medium text-foreground">
              <Check className="h-3.5 w-3.5 text-royal" aria-hidden="true" />
              <span>{copy.verifiedChip}</span>
            </span>

            <h2
              id="modal-headline"
              style={{ textWrap: 'balance' }}
              className="mt-2.5 text-[23px] font-[460] leading-[1.14] tracking-[-0.02em] text-foreground"
            >
              {copy.headline}
            </h2>

            {/* Urgency chip directly under headline */}
            <div className="mt-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo px-3 py-1 text-[12.5px] font-medium text-lavender">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.urgencyChip}</span>
              </span>
            </div>

            <p className="mt-2.5 text-sm leading-[1.45] text-secondary">
              {copy.vaultPitch}
            </p>

            {/* Primary OS-matched CTA */}
            <MovingBorderButton
              as="a"
              href={primary.url}
              {...extProps(primary.url)}
              aria-label={`${primary.label} ${primary.name}`}
              borderRadius="1rem"
              rx="16"
              ry="16"
              duration={3200}
              containerClassName="mt-4 block h-14 w-full bg-royal p-[1.5px] transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              borderClassName="h-24 w-24 opacity-100"
              className="gap-3 border-0 bg-primary hover:bg-primary-hover px-5 text-on-primary backdrop-blur-none"
            >
              <primary.Icon className="h-5 w-5 shrink-0" />
              <span className="flex flex-col text-left leading-tight">
                <span className="text-[10px] font-medium tracking-wide text-on-primary">
                  {primary.label}
                </span>
                <span className="text-base font-semibold">{primary.name}</span>
              </span>
            </MovingBorderButton>

            {/* "Also on {other store}" text link */}
            <div className="mt-1 flex justify-center">
              <a
                href={secondary.url}
                {...extProps(secondary.url)}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary hover:underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md px-2"
              >
                {copy.alsoOnPrefix} {secondary.name}
              </a>
            </div>

            {/* Desktop-only QR */}
            <div className="mt-2 hidden items-center justify-center gap-3 border-t border-hairline pt-3 md:flex">
              <div className="relative h-16 w-16 rounded-[12px] bg-qr border border-hairline p-1.5 shrink-0">
                <Image
                  src={QR_IMAGE_SRC}
                  alt={`QR code to download ${APP_NAME}`}
                  fill
                  loading="lazy"
                  className="object-contain p-1"
                  sizes="64px"
                />
              </div>
              <span className="text-xs font-medium text-foreground">{copy.qrLabel}</span>
            </div>
          </div>
        </div>

        {/* Standalone Download Invoice Pill below the card (downloads PDF, does not close) */}
        <button
          type="button"
          onClick={triggerDownload}
          aria-label={copy.downloadInvoiceAriaLabel}
          className="inline-flex min-h-[48px] w-auto shrink-0 items-center gap-2.5 rounded-full bg-background border border-hairline px-5 text-sm font-medium text-foreground transition-[transform,opacity] duration-150 hover:opacity-95 active:scale-[0.98] motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lavender text-foreground shrink-0">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>{copy.downloadInvoiceLabel}</span>
        </button>
      </div>
    </div>
  );
}
