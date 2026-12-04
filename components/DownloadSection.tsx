import React from 'react';
import Image from 'next/image';
import {
  APP_NAME,
  APP_STORE_URL,
  PLAY_STORE_URL,
  QR_IMAGE_SRC,
  content,
} from '@/lib/siteConfig';

function AppleStoreIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.67-.82 1.13-1.96.99-3.12-1.01.05-2.24.69-2.94 1.51-.62.72-1.16 1.88-1.02 3 .01 0 .07.01.12.01 1.05 0 2.18-.58 2.85-1.4z" />
    </svg>
  );
}

function GooglePlayTriangleIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.609 1.814L13.793 12 3.61 22.186A2.25 2.25 0 0 1 3 20.625V3.375c0-.621.252-1.217.609-1.561z"
        fill="#00D2FF"
      />
      <path
        d="M17.18 8.613L13.793 12l3.387 3.387 3.83-2.176c1.08-.613 1.08-1.809 0-2.422l-3.83-2.176z"
        fill="#FFC107"
      />
      <path
        d="M13.793 12L3.609 1.814c.34-.34.82-.53 1.341-.234l12.23 6.945L13.793 12z"
        fill="#00E676"
      />
      <path
        d="M13.793 12l3.387 3.475-12.23 6.945c-.521.296-1.001.106-1.341-.234L13.793 12z"
        fill="#FF3D57"
      />
    </svg>
  );
}

export function DownloadSection() {
  const { heading, closer, compatibilityLabel, qrLabel, qrHint, screenImage } =
    content.downloadBlock;

  return (
    <section
      id="store-download"
      aria-labelledby="download-block-heading"
      className="w-full flex-1 flex flex-col justify-center bg-[#0f172a] text-slate-50 px-5 sm:px-6 lg:px-10 py-6 sm:py-10"
    >
      <div className="max-w-7xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 items-center gap-8 md:gap-12 lg:gap-16">
        {/* Desktop Left Column: Dual-Phone Store Showcase */}
        <div className="hidden md:flex justify-center items-center">
          <Image
            src={screenImage}
            alt={`${APP_NAME} on Google Play and App Store`}
            width={3000}
            height={3000}
            quality={80}
            loading="lazy"
            sizes="(max-width: 1023px) 440px, 540px"
            className="w-full max-w-[440px] lg:max-w-[540px] lg:max-h-[66svh] h-auto object-contain mx-auto"
          />
        </div>

        {/* Right Column (Desktop) / Single Column (Mobile): Content + QR + Store CTAs */}
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <span className="text-[11px] font-bold uppercase tracking-widest text-purple-400">
            Get the app
          </span>

          <h2
            id="download-block-heading"
            className="mt-1.5 text-2xl sm:text-4xl lg:text-[42px] font-black text-white tracking-tight leading-[1.1] max-w-lg"
          >
            {heading}
          </h2>

          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
            {closer}
          </p>

          {/* Mobile-only Store Mockup placed between description and store buttons */}
          <div className="md:hidden w-full max-w-[210px] mx-auto my-5 sm:my-6">
            <Image
              src={screenImage}
              alt={`${APP_NAME} on Google Play and App Store`}
              width={3000}
              height={3000}
              quality={80}
              loading="lazy"
              sizes="210px"
              className="w-full max-w-[210px] h-auto object-contain mx-auto"
            />
          </div>

          {/* Desktop-only QR Code Block */}
          <div className="hidden md:flex items-center gap-4 mt-6">
            <div className="relative w-28 h-28 lg:w-32 lg:h-32 p-2.5 bg-white rounded-2xl shadow-lg shrink-0">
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
              <span className="text-sm font-semibold text-white">{qrLabel}</span>
              <span className="mt-1 text-xs text-slate-400 max-w-[160px] leading-snug">
                {qrHint}
              </span>
            </div>
          </div>

          {/* Store CTA Buttons */}
          <div className="mt-1 md:mt-6 grid grid-cols-2 gap-3 w-full max-w-sm mx-auto md:flex md:flex-wrap md:max-w-none md:mx-0 md:justify-start md:gap-4">
            <a
              href={APP_STORE_URL}
              target={APP_STORE_URL === '#' ? undefined : '_blank'}
              rel={APP_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
              aria-label={`Download ${APP_NAME} on the App Store`}
              className="inline-flex items-center justify-center gap-2.5 md:gap-3.5 min-h-[44px] bg-[#F8F9FA] hover:bg-white text-[#11131F] rounded-2xl px-3.5 py-2.5 md:px-6 md:py-3.5 border-0 shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap"
            >
              <AppleStoreIcon className="w-5 h-5 md:w-7 md:h-7 text-black shrink-0" />
              <span className="flex flex-col text-left leading-tight">
                <span className="text-[10px] md:text-[11px] font-medium tracking-wide text-slate-500 whitespace-nowrap">
                  Download on the
                </span>
                <span className="text-sm md:text-lg font-semibold text-slate-900 tracking-tight whitespace-nowrap">
                  App Store
                </span>
              </span>
            </a>

            <a
              href={PLAY_STORE_URL}
              target={PLAY_STORE_URL === '#' ? undefined : '_blank'}
              rel={PLAY_STORE_URL === '#' ? undefined : 'noopener noreferrer'}
              aria-label={`Get ${APP_NAME} on Google Play`}
              className="inline-flex items-center justify-center gap-2.5 md:gap-3.5 min-h-[44px] bg-[#F8F9FA] hover:bg-white text-[#11131F] rounded-2xl px-3.5 py-2.5 md:px-6 md:py-3.5 border-0 shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap"
            >
              <GooglePlayTriangleIcon className="w-5 h-5 md:w-7 md:h-7 shrink-0" />
              <span className="flex flex-col text-left leading-tight">
                <span className="text-[10px] md:text-[11px] font-medium tracking-wide text-slate-500 uppercase whitespace-nowrap">
                  GET IT ON
                </span>
                <span className="text-sm md:text-lg font-semibold text-slate-900 tracking-tight whitespace-nowrap">
                  Google Play
                </span>
              </span>
            </a>
          </div>

          <p className="mt-3 text-xs text-slate-400">{compatibilityLabel}</p>
        </div>
      </div>
    </section>
  );
}
