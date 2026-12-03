import React from 'react';
import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import { PhoneFrame } from './PhoneFrame';
import {
  APP_NAME,
  APP_STORE_URL,
  PLAY_STORE_URL,
  QR_IMAGE_SRC,
  content,
} from '@/lib/siteConfig';

export function DownloadSection() {
  const { heading, closer, compatibilityLabel, qrLabel, qrHint } = content.downloadBlock;

  return (
    <section
      id="store-download"
      aria-labelledby="download-block-heading"
      className="w-full bg-[#f6f7fb] border-t border-slate-200/80 py-12 sm:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto relative rounded-3xl bg-white border border-slate-200/80 shadow-[0_12px_36px_rgba(15,23,42,0.05)] overflow-hidden p-6 sm:p-10 lg:px-12 lg:py-10">
        {/* Soft lavender curved backdrop behind phone & QR (desktop) */}
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 w-[58%] h-[135%] rounded-full bg-[radial-gradient(circle_at_center,rgba(237,233,254,0.85)_0%,rgba(245,243,255,0.45)_55%,transparent_75%)]"
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-8 lg:gap-6">
          {/* Left Column: Brand Logo, Headline, Copy, Store Badges & Compatibility */}
          <div className="md:col-span-7 lg:col-span-6 flex flex-col items-center md:items-start text-center md:text-left">
            <div className="relative h-7 sm:h-8 w-28 sm:w-32 mb-4">
              <Image
                src="/assets/logos/kalyani-motors.png"
                alt="Kalyani Motors"
                fill
                loading="lazy"
                className="object-contain object-center md:object-left"
                sizes="128px"
              />
            </div>

            <h2
              id="download-block-heading"
              className="text-2xl sm:text-3xl lg:text-[36px] font-black text-slate-900 tracking-tight leading-[1.12] max-w-md"
            >
              {heading}
            </h2>

            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
              {closer}
            </p>

            {/* Official Store Badges */}
            <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <a
                href={APP_STORE_URL}
                target={APP_STORE_URL === '#' ? undefined : '_blank'}
                rel={APP_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
                aria-label={`Download ${APP_NAME} on the App Store`}
                className="relative h-12 w-40 min-h-[44px] hover:opacity-90 active:scale-[0.98] transition-transform duration-150 rounded-lg overflow-hidden shadow-sm"
              >
                <Image
                  src="/assets/app-store-badge.svg"
                  alt="Download on the App Store"
                  fill
                  loading="lazy"
                  className="object-contain"
                  sizes="160px"
                />
              </a>

              <a
                href={PLAY_STORE_URL}
                target={PLAY_STORE_URL === '#' ? undefined : '_blank'}
                rel={PLAY_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
                aria-label={`Get ${APP_NAME} on Google Play`}
                className="relative h-12 w-40 min-h-[44px] hover:opacity-90 active:scale-[0.98] transition-transform duration-150 rounded-lg overflow-hidden shadow-sm"
              >
                <Image
                  src="/assets/play-store-badge.svg"
                  alt="Get it on Google Play"
                  fill
                  loading="lazy"
                  className="object-contain"
                  sizes="160px"
                />
              </a>
            </div>

            {/* Compatibility Row */}
            <p className="mt-5 inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600">
              <CheckCircle2 className="w-4 h-4 text-purple-700 shrink-0" aria-hidden="true" />
              <span>{compatibilityLabel}</span>
            </p>
          </div>

          {/* Center Column: Phone Mockup (Desktop lg+) */}
          <div className="hidden lg:flex lg:col-span-3 justify-center items-center">
            <div className="w-[190px] xl:w-[205px]">
              <PhoneFrame
                screenImage="/assets/screens/home.png"
                alt={`${APP_NAME} home screen`}
                priority={false}
                isCenter
                className="w-full"
              />
            </div>
          </div>

          {/* Right Column: Desktop/Tablet QR Code (hidden on mobile) */}
          <div className="hidden md:flex md:col-span-5 lg:col-span-3 flex-col items-center justify-center text-center">
            <div className="relative w-36 h-36 rounded-2xl bg-white border border-slate-100 shadow-[0_8px_24px_rgba(15,23,42,0.07)] p-2.5">
              <Image
                src={QR_IMAGE_SRC}
                alt={`QR code to download ${APP_NAME}`}
                fill
                loading="lazy"
                className="object-contain p-2"
                sizes="144px"
              />
            </div>
            <span className="mt-3.5 text-sm font-bold text-slate-900">{qrLabel}</span>
            <span className="mt-1 text-xs text-slate-500 max-w-[170px] leading-snug">
              {qrHint}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
