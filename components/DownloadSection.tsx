import React from 'react';
import Image from 'next/image';
import {
  APP_NAME,
  APP_STORE_URL,
  PLAY_STORE_URL,
  QR_IMAGE_SRC,
  content,
} from '@/lib/siteConfig';

export function DownloadSection() {
  const { heading, closer, qrLabel, qrHint } = content.downloadBlock;

  return (
    <section
      id="store-download"
      aria-labelledby="download-block-heading"
      className="w-full bg-[#f6f7fb] border-t border-slate-200/80 py-12 sm:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-4xl mx-auto rounded-3xl bg-white border border-slate-200/90 shadow-sm p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="text-center md:text-left max-w-md">
          <h2
            id="download-block-heading"
            className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight"
          >
            {heading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            {closer}
          </p>

          <div className="mt-6 flex flex-col xs:flex-row sm:flex-row items-center justify-center md:justify-start gap-3">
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
                className="object-contain"
                sizes="160px"
              />
            </a>
          </div>
        </div>

        {/* Desktop-only QR Code */}
        <div className="hidden md:flex flex-col items-center shrink-0 rounded-2xl bg-[#f8fafc] border border-slate-200/80 p-4">
          <div className="relative w-32 h-32 rounded-xl overflow-hidden bg-white border border-slate-100 p-1.5">
            <Image
              src={QR_IMAGE_SRC}
              alt={`QR code to download ${APP_NAME}`}
              fill
              loading="lazy"
              className="object-contain p-1"
              sizes="128px"
            />
          </div>
          <span className="mt-2.5 text-xs font-bold text-slate-900">{qrLabel}</span>
          <span className="text-[11px] text-slate-500">{qrHint}</span>
        </div>
      </div>
    </section>
  );
}
