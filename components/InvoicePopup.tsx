'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { X, Download, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import { useLenis } from './LenisProvider';
import { siteConfig } from '@/config/site';

interface InvoicePopupProps {
  invoiceUrl: string;
  customerName?: string;
}

export function InvoicePopup({ invoiceUrl, customerName: _customerName }: InvoicePopupProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [_downloadTriggered, setDownloadTriggered] = useState(false);
  const { pause, resume } = useLenis();
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Trigger invoice download
  const triggerDownload = useCallback(() => {
    if (typeof window === 'undefined') return;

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
      // Fallback: window.open
      window.open(invoiceUrl, '_blank');
    }
  }, [invoiceUrl]);

  // Handle close: (1) close modal, (2) trigger download
  const handleCloseAndDownload = useCallback(() => {
    setIsOpen(false);
    setDownloadTriggered(true);
    resume();
    // Trigger download
    setTimeout(() => {
      triggerDownload();
    }, 100);
  }, [resume, triggerDownload]);

  // Pause Lenis and lock body scroll while modal is open
  useEffect(() => {
    if (isOpen) {
      pause();
      document.body.style.overflow = 'hidden';
      // Auto-focus the close & download button for accessibility
      closeButtonRef.current?.focus();
    } else {
      resume();
      document.body.style.overflow = '';
    }

    return () => {
      resume();
      document.body.style.overflow = '';
    };
  }, [isOpen, pause, resume]);

  // Esc key closes & triggers download + Focus trap
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCloseAndDownload();
        return;
      }

      // Focus trap
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleCloseAndDownload]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-headline"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-300"
    >
      {/* Modal Dialog Card */}
      <div
        ref={modalRef}
        className="relative w-full max-w-lg bg-white rounded-[28px] sm:rounded-[36px] shadow-[0_25px_70px_rgba(0,0,0,0.45)] border border-slate-100 overflow-hidden flex flex-col max-h-[92svh]"
      >
        {/* Top Header Bar with Prominent "Close & Download Invoice" Pill */}
        <div className="pt-3.5 sm:pt-4 px-4 sm:px-6 flex items-center justify-between border-b border-slate-100 pb-3 bg-slate-50/80">
          <div className="flex items-center gap-2">
            <span className="relative h-6 w-24 inline-block">
              <Image
                src="/assets/logos/kalyani-motors.png"
                alt="Kalyani Motors"
                fill
                className="object-contain object-left"
                sizes="96px"
              />
            </span>
            <span className="hidden sm:inline-block text-[10px] font-bold text-purple-700 bg-purple-100/70 px-2 py-0.5 rounded-full">
              Official App
            </span>
          </div>

          {/* Noticeable Close Button with Always-Visible Text Label */}
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleCloseAndDownload}
            aria-label="Close and download invoice"
            title="Clicking will close popup and start invoice download"
            className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-purple-800 text-white shadow-sm transition-all duration-200 cursor-pointer active:scale-95"
          >
            <span className="text-[11px] sm:text-xs font-bold whitespace-nowrap">
              <span className="hidden sm:inline">Close &amp; Download Invoice</span>
              <span className="sm:hidden">Close · Download</span>
            </span>
            <div className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30">
              <X className="w-3 h-3 text-white" />
            </div>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 flex-1 overflow-y-auto flex flex-col items-center text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-800 text-[11px] font-bold mb-2.5 border border-purple-200/60">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Payment Verified</span>
          </div>

          {/* Heading */}
          <h2
            id="modal-headline"
            className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight"
          >
            Get the Kalyani Motors App
          </h2>

          {/* 1-2 lines of Benefits */}
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 max-w-sm leading-relaxed">
            Track service history, book doorstep maintenance, manage vehicle warranty, and keep all your invoices in one secure place.
          </p>

          {/* App Preview Mockup Card */}
          <div className="w-full my-4 p-3 rounded-2xl bg-gradient-to-br from-purple-50 via-slate-50 to-indigo-50/60 border border-purple-100 flex items-center gap-3 text-left">
            <div className="relative w-16 h-24 rounded-xl overflow-hidden shrink-0 shadow-md border border-slate-200">
              <Image
                src="/assets/screens/home.png"
                alt="App Home Preview"
                fill
                className="object-cover object-top"
                sizes="64px"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-900">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Maruti Authorized Digital Portal</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">
                Arena · Nexa · TrueValue online vehicle records and instant service scheduling.
              </p>
              <div className="mt-1.5 flex items-center gap-1 text-[9px] font-semibold text-purple-700">
                <CheckCircle2 className="w-3 h-3 text-purple-600" />
                <span>Invoice will download automatically</span>
              </div>
            </div>
          </div>

          {/* Large Tappable App Store & Google Play Badges */}
          <div className="w-full space-y-2 mt-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Download now for smartphone
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
              {/* Apple App Store */}
              <a
                href={siteConfig.APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Download on App Store"
                className="relative h-12 w-full sm:w-44 hover:opacity-90 active:scale-95 transition-all shadow-sm rounded-xl overflow-hidden"
              >
                <Image
                  src="/assets/app-store-badge.svg"
                  alt="Download on App Store"
                  fill
                  className="object-contain"
                />
              </a>

              {/* Google Play Store */}
              <a
                href={siteConfig.PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Get it on Google Play"
                className="relative h-12 w-full sm:w-44 hover:opacity-90 active:scale-95 transition-all shadow-sm rounded-xl overflow-hidden"
              >
                <Image
                  src="/assets/play-store-badge.svg"
                  alt="Get it on Google Play"
                  fill
                  className="object-contain"
                />
              </a>
            </div>
          </div>

          {/* Secondary Direct Action */}
          <div className="mt-4 pt-3 border-t border-slate-100 w-full flex items-center justify-center">
            <button
              type="button"
              onClick={handleCloseAndDownload}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:text-purple-900 underline underline-offset-4 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Direct Download Invoice (PDF)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
