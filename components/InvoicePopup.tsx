'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { X, CheckCircle2 } from 'lucide-react';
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

const STORES = {
  apple: { name: 'App Store', label: 'Download on the', url: siteConfig.APP_STORE_URL, Icon: ModalAppleIcon },
  play: { name: 'Google Play', label: 'Get it on', url: siteConfig.PLAY_STORE_URL, Icon: ModalGooglePlayIcon },
} as const;

const extProps = (url: string) =>
  url === '#' ? {} : { target: '_blank', rel: 'noopener noreferrer' };

interface InvoicePopupProps {
  invoiceUrl: string;
  customerName?: string;
}

const emptySubscribe = () => () => {};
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

  const handleCloseAndDownload = useCallback(() => {
    setIsOpen(false);
    setTimeout(triggerDownload, 100);
  }, [triggerDownload]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      modalRef.current?.focus({ preventScroll: true });
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCloseAndDownload();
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
  }, [isOpen, handleCloseAndDownload]);

  if (!isOpen) return null;

  const order = platform === 'ios' ? ['apple', 'play'] : platform === 'android' ? ['play', 'apple'] : ['apple', 'play'];
  const primary = STORES[order[0] as 'apple' | 'play'];
  const secondary = STORES[order[1] as 'apple' | 'play'];
  const copy = content.invoicePopup;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-headline"
      className="fixed inset-0 z-[100] overflow-y-auto bg-[#292827]/75"
      style={{
        paddingTop: 'max(16px, env(safe-area-inset-top))',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
      }}
    >
      <div className="flex min-h-full items-center justify-center px-4 py-3">
        {/* ref covers card + close pill so the focus trap includes both */}
        <div
          ref={modalRef}
          tabIndex={-1}
          className="flex w-full max-w-[368px] flex-col items-center gap-3.5 focus:outline-none"
        >
          {/* Card: flat layered "pocket" (lilac card behind parchment sheet, flat solid fills, no blur, no shadow) */}
          <div className="relative w-full">
            {/* Back Lilac Card */}
            <div className="relative z-0 mx-[6%] h-[232px] overflow-hidden rounded-[24px] bg-[#d4c7ff] border border-[#292827]/12">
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

              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#ffffff] border border-[#421d24]/15 px-2.5 py-1 text-[11px] font-semibold text-[#421d24]">
                <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                {copy.verifiedChip}
              </span>

              {/* App screenshot peeking out of the pocket, kept cleanly below header row */}
              <div className="absolute bottom-0 left-1/2 h-[168px] w-[104px] -translate-x-1/2 overflow-hidden rounded-t-[18px] border border-[#292827]/15 bg-[#ffffff]">
                <Image
                  src="/assets/screens/img3.png"
                  alt="Kalyani Motors Super App preview"
                  fill
                  className="object-cover object-top"
                  sizes="104px"
                  priority
                />
              </div>
            </div>

            {/* Front Parchment Pocket with flat curved top edge */}
            <div className="relative z-10 -mt-8 rounded-b-[24px] bg-[#f2f0eb] border-x border-b border-[#e3e3e2] px-5 sm:px-6 pb-5 pt-3 text-left">
              <span aria-hidden="true" className="absolute -top-8 left-0 h-8 w-[20%] rounded-tl-[20px] bg-[#d4c7ff] border-l border-[#292827]/10" />
              <span aria-hidden="true" className="absolute -top-8 right-0 h-8 w-[20%] rounded-tr-[20px] bg-[#d4c7ff] border-r border-[#292827]/10" />
              <svg
                className="absolute left-0 -top-[26px] h-7 w-full"
                viewBox="0 0 360 28"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0 28 C 100 2 260 2 360 28 Z" fill="#f2f0eb" />
              </svg>

              <p className="text-xs font-semibold text-[#421d24]">
                {copy.urgencyLine}
              </p>

              <h2
                id="modal-headline"
                className="mt-1 text-[22px] font-[460] leading-[1.15] tracking-[-0.02em] text-[#292827]"
              >
                {copy.headline}
              </h2>

              <p className="mt-2 text-sm leading-[1.45] text-[#666666]">
                {copy.vaultPitch}
              </p>

              {/* Primary OS-matched Wine CTA */}
              <a
                href={primary.url}
                {...extProps(primary.url)}
                aria-label={`${primary.label} ${primary.name}`}
                className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-3 rounded-[16px] bg-[#421d24] hover:bg-[#2d1217] px-5 text-[#ffffff] transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#421d24] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f2f0eb]"
              >
                <primary.Icon className="h-5 w-5 shrink-0" />
                <span className="flex flex-col text-left leading-tight">
                  <span className="text-[10px] font-medium tracking-wide text-[#f2f0eb]/80">
                    {primary.label}
                  </span>
                  <span className="text-base font-semibold">{primary.name}</span>
                </span>
              </a>

              <div className="mt-1 flex justify-center">
                <a
                  href={secondary.url}
                  {...extProps(secondary.url)}
                  className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#714cb6] hover:underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#714cb6] rounded-md px-2"
                >
                  Also on {secondary.name}
                </a>
              </div>

              {/* Desktop-only QR */}
              <div className="mt-2 hidden items-center justify-center gap-3 border-t border-[#e3e3e2] pt-3.5 md:flex">
                <div className="relative h-16 w-16 rounded-[12px] bg-[#ffffff] border border-[#e3e3e2] p-1.5 shrink-0">
                  <Image
                    src={QR_IMAGE_SRC}
                    alt={`QR code to download ${APP_NAME}`}
                    fill
                    loading="lazy"
                    className="object-contain p-1"
                    sizes="64px"
                  />
                </div>
                <span className="text-xs font-medium text-[#292827]">Scan to download</span>
              </div>
            </div>
          </div>

          {/* Obvious exit below the card: closes popup AND downloads the invoice */}
          <button
            type="button"
            onClick={handleCloseAndDownload}
            aria-label={copy.closeAndDownloadLabel}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#f2f0eb] hover:bg-[#ffffff] border border-[#e3e3e2] px-5 text-sm font-semibold text-[#421d24] transition-transform active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4c7ff]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#d4c7ff] text-[#421d24]">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            {copy.closeAndDownloadLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
