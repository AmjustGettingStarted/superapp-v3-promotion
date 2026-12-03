import React from 'react';
import Image from 'next/image';
import { PhoneFrame } from './PhoneFrame';
import {
  APP_NAME,
  APP_STORE_URL,
  PLAY_STORE_URL,
  QR_IMAGE_SRC,
  content,
} from '@/lib/siteConfig';

export function DownloadSection() {
  const { heading, closer, compatibilityLabel, qrLabel, screenImage } = content.downloadBlock;

  return (
    <section
      id="store-download"
      aria-labelledby="download-block-heading"
      className="w-full flex-1 flex flex-col justify-center bg-[#0f172a] text-slate-50 px-5 sm:px-6 lg:px-8 py-6 sm:py-10"
    >
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 items-center gap-6 sm:gap-8 lg:gap-10">
        {/* Left: Headline, One Supporting Line, Store Buttons */}
        <div className="md:col-span-7 lg:col-span-6 flex flex-col items-center md:items-start text-center md:text-left">
          <span className="text-[11px] font-bold uppercase tracking-widest text-purple-400">
            Get the app
          </span>

          <h2
            id="download-block-heading"
            className="mt-1.5 text-2xl sm:text-4xl lg:text-[42px] font-black text-white tracking-tight leading-[1.1] max-w-md"
          >
            {heading}
          </h2>

          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
            {closer}
          </p>

          <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <a
              href={APP_STORE_URL}
              target={APP_STORE_URL === '#' ? undefined : '_blank'}
              rel={APP_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
              aria-label={`Download ${APP_NAME} on the App Store`}
              className="relative h-12 w-40 min-h-[44px] hover:opacity-90 active:scale-[0.98] transition-transform duration-150 rounded-lg overflow-hidden border border-white/20"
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
              className="relative h-12 w-40 min-h-[44px] hover:opacity-90 active:scale-[0.98] transition-transform duration-150 rounded-lg overflow-hidden border border-white/20"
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

          <p className="mt-3 text-xs text-slate-400">{compatibilityLabel}</p>
        </div>

        {/* Center / Mobile Tucked: Phone Image */}
        <div className="md:col-span-5 lg:col-span-3 flex justify-center items-center">
          <div className="w-[108px] sm:w-[155px] lg:w-[185px]">
            <PhoneFrame
              screenImage={screenImage}
              alt={`${APP_NAME} onboarding screen`}
              priority={false}
              isCenter={false}
              className="w-full"
            />
          </div>
        </div>

        {/* Right: Desktop White QR Card (hidden on mobile) */}
        <div className="hidden md:flex md:col-span-12 lg:col-span-3 flex-col items-center justify-center text-center">
          <div className="relative w-32 h-32 lg:w-36 lg:h-36 rounded-2xl bg-white p-2.5">
            <Image
              src={QR_IMAGE_SRC}
              alt={`QR code to download ${APP_NAME}`}
              fill
              loading="lazy"
              className="object-contain p-2"
              sizes="144px"
            />
          </div>
          <span className="mt-3 text-xs sm:text-sm font-semibold text-white">{qrLabel}</span>
        </div>
      </div>
    </section>
  );
}
