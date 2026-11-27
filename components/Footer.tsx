'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Globe, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { siteConfig } from '@/config/site';

interface FooterProps {
  downloadUrl?: string | null;
}

export function Footer({ downloadUrl }: FooterProps) {
  return (
    <footer
      id="store-download"
      className="w-full bg-[#f8fafc] text-slate-800 border-t border-slate-200/90 py-10 sm:py-12 relative z-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Row: Left (Logo & Tagline) | Right (Store Badges & Website) */}
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8 pb-8 border-b border-slate-200/80 text-center md:text-left">
          {/* Left Column: Logo & Tagline */}
          <div className="flex flex-col items-center md:items-start">
            <Link href="/" className="relative h-9 w-36 mb-2.5 inline-block">
              <Image
                src="/assets/logos/kalyani-motors.png"
                alt="Kalyani Motors Logo"
                fill
                className="object-contain object-left"
                sizes="144px"
              />
            </Link>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
              Simplifying car ownership across Arena, Nexa & TrueValue. Customer Delight at every mile.
            </p>
          </div>

          {/* Right Column: Store Badges & Website Link */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* App Store Badge */}
            <a
              href={siteConfig.APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download on App Store"
              className="relative h-11 w-36 hover:opacity-90 hover:scale-105 active:scale-95 transition-all duration-200 shadow-sm rounded-lg overflow-hidden"
            >
              <Image
                src="/assets/app-store-badge.svg"
                alt="Download on App Store"
                fill
                className="object-contain"
              />
            </a>

            {/* Google Play Badge */}
            <a
              href={siteConfig.PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Get it on Google Play"
              className="relative h-11 w-36 hover:opacity-90 hover:scale-105 active:scale-95 transition-all duration-200 shadow-sm rounded-lg overflow-hidden"
            >
              <Image
                src="/assets/play-store-badge.svg"
                alt="Get it on Google Play"
                fill
                className="object-contain"
              />
            </a>

            {/* Visit Website link */}
            <a
              href={siteConfig.WEBSITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-purple-300 text-xs sm:text-sm font-semibold text-slate-700 hover:text-purple-700 hover:shadow-sm transition-all duration-200"
            >
              <Globe className="w-4 h-4 text-purple-600" />
              <span>Visit Website</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </div>
        </div>

        {/* Fallback Invoice Download link if verified */}
        {downloadUrl && (
          <div className="py-3 text-center md:text-left">
            <a
              href={downloadUrl}
              download="Kalyani_Motors_Invoice.pdf"
              className="inline-flex items-center gap-2 text-xs font-semibold text-purple-700 hover:text-purple-900 underline underline-offset-4"
            >
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Download invoice again (PDF)</span>
            </a>
          </div>
        )}

        {/* Bottom Row: Copyright & Maruti Dealer Tag */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 text-center sm:text-left">
          <p>© 2026 Kalyani Motors Pvt. Ltd. All rights reserved.</p>
          <p className="flex items-center gap-1.5 font-medium text-slate-600">
            <span>Maruti Suzuki authorised dealer</span>
            <span className="text-slate-300">•</span>
            <span>Arena & Nexa</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
