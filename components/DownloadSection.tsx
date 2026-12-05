import React from 'react';
import Image from 'next/image';
import { APP_NAME, QR_IMAGE_SRC, content } from '@/lib/siteConfig';
import { StoreCtaPills } from '@/components/StoreCtaPills';
import { RevealOnEnter } from '@/components/RevealOnEnter';

export function DownloadSection() {
  const { heading, closer, compatibilityLabel, qrLabel, qrHint, screenImage } =
    content.downloadBlock;

  return (
    <section
      id="store-download"
      aria-labelledby="download-block-heading"
      className="w-full flex-1 flex flex-col justify-center bg-[#d4c7ff] text-[#292827] px-5 sm:px-8 py-12 sm:py-16"
    >
      <RevealOnEnter className="max-w-[1200px] w-full mx-auto grid grid-cols-1 md:grid-cols-2 items-center gap-8 md:gap-12 lg:gap-16">
        {/* Desktop Left Column: Dual-Phone Store Showcase */}
        <div className="hidden md:flex justify-center items-center relative">
          <Image
            src={screenImage}
            alt={`${APP_NAME} on Google Play and App Store`}
            width={3000}
            height={3000}
            quality={80}
            loading="lazy"
            sizes="(max-width: 1023px) 420px, 520px"
            className="w-full max-w-[420px] lg:max-w-[520px] lg:max-h-[64svh] h-auto object-contain mx-auto"
          />
        </div>

        {/* Right Column (Desktop) / Single Column (Mobile): Left-aligned Copy + QR + Store Pills */}
        <div className="flex flex-col items-start text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#421d24]">
            Get the app
          </span>

          <h2
            id="download-block-heading"
            className="mt-2 text-[28px] sm:text-[38px] lg:text-[46px] font-[460] text-[#292827] tracking-[-0.025em] leading-[1.06] max-w-lg"
          >
            {heading}
          </h2>

          <p className="mt-3 text-base text-[#292827]/80 leading-relaxed max-w-md">
            {closer}
          </p>

          {/* Mobile-only Store Mockup placed cleanly below description */}
          <div className="md:hidden w-full max-w-[220px] mx-auto my-5">
            <Image
              src={screenImage}
              alt={`${APP_NAME} on Google Play and App Store`}
              width={3000}
              height={3000}
              quality={80}
              loading="lazy"
              sizes="220px"
              className="w-full max-w-[220px] h-auto object-contain mx-auto"
            />
          </div>

          {/* Desktop-only QR Code Block (white card with hairline border, no shadow) */}
          <div className="hidden md:flex items-center gap-4 mt-6">
            <div className="relative w-28 h-28 lg:w-32 lg:h-32 p-2.5 bg-[#ffffff] border border-[#292827]/15 rounded-[16px] shrink-0">
              <Image
                src={QR_IMAGE_SRC}
                alt={`QR code to download ${APP_NAME}`}
                fill
                loading="lazy"
                className="object-contain p-2"
                sizes="128px"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-semibold text-[#292827]">{qrLabel}</span>
              <span className="mt-1 text-xs text-[#292827]/75 max-w-[170px] leading-snug">
                {qrHint}
              </span>
            </div>
          </div>

          {/* Compact Stadium-Pill Store Buttons (OS-detected first on mobile) */}
          <StoreCtaPills />

          <p className="mt-3 text-xs font-medium text-[#292827]/75">{compatibilityLabel}</p>
        </div>
      </RevealOnEnter>
    </section>
  );
}
