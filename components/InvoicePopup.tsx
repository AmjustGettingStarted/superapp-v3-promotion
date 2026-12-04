'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { X, CheckCircle2 } from 'lucide-react';
import { APP_NAME, QR_IMAGE_SRC, siteConfig } from '@/lib/siteConfig';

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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-headline"
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/70 animate-in fade-in duration-200"
      style={{
        paddingTop: 'max(16px, env(safe-area-inset-top))',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
      }}
    >
      <div className="flex min-h-full items-center justify-center px-4">
        {/* ref covers card + close pill so the focus trap includes both */}
        <div
          ref={modalRef}
          tabIndex={-1}
          className="flex w-full max-w-[360px] flex-col items-center gap-4 focus:outline-none animate-in zoom-in-95 duration-200"
        >
          {/* Card: layered "pocket" */}
          <div className="relative w-full">
            {/* Hero card (sits behind the pocket) */}
            <div className="relative z-0 mx-[7%] h-[240px] overflow-hidden rounded-[26px] bg-gradient-to-br from-[#F1ECFF] via-[#DDD1FF] to-[#BFA9FF] shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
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
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-bold text-purple-800">
                <CheckCircle2 className="h-3 w-3" />
                Payment verified
              </span>

              {/* Phone anchored to the bottom, so the pocket hides its lower part */}
              <div className="absolute bottom-0 left-1/2 h-[200px] w-[116px] -translate-x-1/2 overflow-hidden rounded-t-[22px] border border-white/70 shadow-[0_10px_30px_rgba(60,20,160,0.30)]">
                <Image
                  src="/assets/screens/img3.png"
                  alt="Kalyani Motors app preview"
                  fill
                  className="object-cover object-top"
                  sizes="116px"
                  priority
                />
              </div>
            </div>

            {/* Pocket: side flaps + curved front + content */}
            <div className="relative z-10 -mt-10 rounded-b-[28px] bg-white px-6 pb-6 pt-2 text-center shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
              <span aria-hidden="true" className="absolute -top-9 left-0 h-9 w-[22%] rounded-tl-[22px] bg-gradient-to-b from-[#E4D9FF] to-[#D3C2FF]" />
              <span aria-hidden="true" className="absolute -top-9 right-0 h-9 w-[22%] rounded-tr-[22px] bg-gradient-to-b from-[#E4D9FF] to-[#D3C2FF]" />
              <svg
                className="absolute left-0 -top-[28px] h-8 w-full"
                viewBox="0 0 360 32"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0 32 C 100 4 260 4 360 32 Z" fill="#fff" />
              </svg>

              <h2
                id="modal-headline"
                className="text-[22px] font-extrabold leading-tight tracking-tight text-slate-900"
              >
                Get the Kalyani Motors Super App
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Service history, bookings and invoices, all in one place.
              </p>

              {/* Primary store CTA */}
              <a
                href={primary.url}
                {...extProps(primary.url)}
                aria-label={`${primary.label} ${primary.name}`}
                className="mt-5 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#5B21D6] to-[#7B3FF2] px-5 text-white shadow-[0_8px_20px_rgba(91,33,214,0.30)] transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
              >
                <primary.Icon className="h-6 w-6 shrink-0" />
                <span className="flex flex-col text-left leading-tight">
                  <span className="text-[10px] font-medium tracking-wide opacity-80">{primary.label}</span>
                  <span className="text-base font-semibold">{primary.name}</span>
                </span>
              </a>

              <a
                href={secondary.url}
                {...extProps(secondary.url)}
                className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-purple-700 underline underline-offset-4"
              >
                Also on {secondary.name}
              </a>

              {/* Desktop-only QR */}
              <div className="mt-3 hidden items-center justify-center gap-3 border-t border-slate-100 pt-4 md:flex">
                <div className="relative h-16 w-16 rounded-xl bg-slate-50 p-1.5">
                  <Image
                    src={QR_IMAGE_SRC}
                    alt={`QR code to download ${APP_NAME}`}
                    fill
                    loading="lazy"
                    className="object-contain p-1"
                    sizes="64px"
                  />
                </div>
                <span className="text-xs font-semibold text-slate-600">Scan to download</span>
              </div>
            </div>
          </div>

          {/* Obvious exit: closes popup AND downloads the invoice */}
          <button
            type="button"
            onClick={handleCloseAndDownload}
            aria-label="Close and download invoice"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white/15 px-5 text-sm font-bold text-white transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/25">
              <X className="h-3.5 w-3.5" />
            </span>
            Close &amp; Download Invoice
          </button>
        </div>
      </div>
    </div>
  );
}

// Good