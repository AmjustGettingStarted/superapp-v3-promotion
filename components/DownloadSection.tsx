import React from 'react';
import Image from 'next/image';
import { APP_NAME, QR_IMAGE_SRC, content } from '@/lib/siteConfig';
import { StoreCtaPills } from '@/components/StoreCtaPills';
import { RevealOnEnter } from '@/components/RevealOnEnter';

export function DownloadSection() {
  const {
    eyebrow,
    heading,
    validLabel,
    ticketHeading,
    closer,
    stepChips,
    compatibilityLabel,
    qrLabel,
    qrHint,
    screenImage,
  } = content.downloadBlock;

  return (
    <section
      id="store-download"
      aria-labelledby="download-block-heading"
      className="w-full flex-1 flex flex-col justify-center bg-[#d4c7ff] text-[#292827] px-5 sm:px-8 py-14 sm:py-20 overflow-x-clip"
    >
      <RevealOnEnter className="max-w-[1200px] w-full mx-auto">
        {/* Heading above ticket */}
        <div className="text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#421d24]">
            {eyebrow}
          </span>
          <h2
            id="download-block-heading"
            className="mt-2 text-[28px] sm:text-[38px] lg:text-[46px] font-[460] text-[#292827] tracking-[-0.025em] leading-[1.06] max-w-xl"
          >
            {heading}
          </h2>
        </div>

        {/* Boarding Pass Ticket */}
        <div className="relative mt-8 sm:mt-10 rounded-[22px] bg-[#f2f0eb] border border-[#292827]/15">
          {/* Mobile overlapping dual-phone image (top-right edge) */}
          <div className="md:hidden pointer-events-none absolute -top-7 -right-1 z-20 w-[124px] sm:w-[144px]">
            <Image
              src={screenImage}
              alt={`${APP_NAME} on Google Play and App Store`}
              width={3000}
              height={3000}
              quality={80}
              loading="lazy"
              sizes="144px"
              className="w-full h-auto object-contain"
            />
          </div>

          {/* Desktop overlapping dual-phone image (breaking out of top-right edge) */}
          <div className="hidden md:block pointer-events-none absolute md:-top-10 md:-right-4 lg:-top-14 lg:-right-6 z-20 md:w-[220px] lg:w-[260px]">
            <Image
              src={screenImage}
              alt={`${APP_NAME} on Google Play and App Store`}
              width={3000}
              height={3000}
              quality={80}
              loading="lazy"
              sizes="260px"
              className="w-full h-auto object-contain"
            />
          </div>

          {/* MOBILE TICKET (< md): Stacked with horizontal perforation */}
          <div className="flex flex-col md:hidden">
            <div className="p-5 pr-[122px] sm:pr-[144px] text-left">
              <span className="text-xs font-medium text-[#666666]">{validLabel}</span>
              <h3 className="mt-1.5 text-[24px] font-[460] tracking-[-0.02em] leading-[1.12] text-[#292827]">
                {ticketHeading}
              </h3>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {stepChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full bg-[#d4c7ff] px-2.5 py-1 text-xs font-medium text-[#421d24]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Horizontal dashed perforation + section-matched notch circles */}
            <div
              className="relative w-full border-t-[1.5px] border-dashed border-[#c9c6bd]"
              aria-hidden="true"
            >
              <span className="absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full bg-[#d4c7ff]" />
              <span className="absolute -right-3.5 -top-3.5 h-7 w-7 rounded-full bg-[#d4c7ff]" />
            </div>

            <div className="p-5 text-left">
              <StoreCtaPills />
              <p className="mt-3 text-xs font-medium text-[#666666]">{compatibilityLabel}</p>
            </div>
          </div>

          {/* DESKTOP TICKET (md+): Left QR stub | vertical perforation | Main body */}
          <div className="hidden md:flex md:items-stretch">
            {/* Left QR Stub */}
            <div className="md:w-[210px] lg:w-[248px] shrink-0 p-6 lg:p-8 flex flex-col items-center justify-center text-center">
              <div className="relative w-28 h-28 lg:w-32 lg:h-32 p-2.5 bg-[#ffffff] border border-[#e3e3e2] rounded-[16px]">
                <Image
                  src={QR_IMAGE_SRC}
                  alt={`QR code to download ${APP_NAME}`}
                  fill
                  loading="lazy"
                  className="object-contain p-2"
                  sizes="128px"
                />
              </div>
              <span className="mt-3 text-sm font-semibold text-[#292827]">{qrLabel}</span>
              <span className="mt-1 text-xs text-[#666666] leading-snug max-w-[164px]">
                {qrHint}
              </span>
            </div>

            {/* Vertical dashed perforation + top/bottom notch circles */}
            <div
              className="relative self-stretch border-l-[1.5px] border-dashed border-[#c9c6bd]"
              aria-hidden="true"
            >
              <span className="absolute -top-3.5 -left-3.5 h-7 w-7 rounded-full bg-[#d4c7ff]" />
              <span className="absolute -bottom-3.5 -left-3.5 h-7 w-7 rounded-full bg-[#d4c7ff]" />
            </div>

            {/* Main Ticket Body */}
            <div className="flex-1 p-7 lg:p-9 md:pr-[204px] lg:pr-[248px] flex flex-col justify-center text-left">
              <span className="text-xs font-medium text-[#666666]">{validLabel}</span>
              <h3 className="mt-1.5 text-[28px] lg:text-[32px] font-[460] tracking-[-0.022em] leading-[1.1] text-[#292827]">
                {ticketHeading}
              </h3>
              <p className="mt-2.5 text-sm lg:text-base text-[#292827]/80 leading-relaxed max-w-md">
                {closer}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {stepChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full bg-[#d4c7ff] px-3 py-1 text-xs font-medium text-[#421d24]"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <StoreCtaPills />
              <p className="mt-3 text-xs font-medium text-[#666666]">{compatibilityLabel}</p>
            </div>
          </div>
        </div>
      </RevealOnEnter>
    </section>
  );
}
