import React from 'react';
import Image from 'next/image';
import { Check, X } from 'lucide-react';
import { APP_NAME, content } from '@/lib/siteConfig';
import { RevealOnEnter } from '@/components/RevealOnEnter';

export function WhyDownloadSection() {
  const {
    eyebrow,
    heading,
    screenImage,
    withoutLabel,
    withoutItems,
    withLabel,
    withItems,
    howItWorksLine,
  } = content.whyDownload;

  return (
    <section
      id="why-download"
      aria-labelledby="why-download-heading"
      className="w-full min-h-[100svh] bg-[#0c4243] text-[#f2f0eb] flex items-center overflow-x-clip"
    >
      <RevealOnEnter className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#d4c7ff]">
            {eyebrow}
          </span>

          <h2
            id="why-download-heading"
            className="mt-2 text-[30px] sm:text-[40px] lg:text-[49px] font-[460] text-[#f2f0eb] tracking-[-0.025em] leading-[1.06] max-w-xl"
          >
            {heading}
          </h2>
        </div>

        {/* Mobile: stacked cards (Without first, then With). Desktop: side by side, With dominant + overlapping podium */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Without the app card */}
          <div className="lg:col-span-5 rounded-[20px] border border-dashed border-[#4f8081] bg-transparent p-6 sm:p-7 flex flex-col justify-between text-[#8fb3b3]">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8fb3b3]">
                {withoutLabel}
              </span>

              <ul className="mt-5 space-y-4">
                {withoutItems.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-base leading-snug">
                    <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#4f8081] shrink-0">
                      <X className="w-3 h-3 text-[#8fb3b3]" aria-hidden="true" />
                    </span>
                    <span className="line-through decoration-[#8fb3b3]/70">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* With the app card (visually dominant on desktop, wine ground + flat lilac clipped corner + overlapping desktop mockup) */}
          <div className="lg:col-span-7 relative">
            <div className="relative h-full rounded-[20px] bg-[#421d24] text-[#f2f0eb] p-6 sm:p-8 lg:min-h-[360px] flex flex-col justify-between">
              {/* Clipped flat lilac corner circle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[20px] overflow-hidden"
              >
                <span className="absolute -top-12 -right-12 w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-[#d4c7ff]" />
              </div>

              <div className="relative z-10 pr-10 sm:pr-14 lg:pr-72 xl:pr-80">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#d4c7ff]">
                  {withLabel}
                </span>

                <ul className="mt-5 space-y-4 sm:space-y-5">
                  {withItems.map((item) => (
                    <li key={item.title} className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#d4c7ff]/15 shrink-0">
                        <Check className="w-3.5 h-3.5 text-[#d4c7ff]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base sm:text-[17px] font-medium text-[#f2f0eb] leading-snug">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-sm text-[#f2f0eb]/80 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Desktop-only oversized podium image overlapping the With card's top-right edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:flex lg:items-center lg:justify-center lg:absolute lg:-top-16 xl:-top-20 lg:-right-10 xl:-right-12 lg:z-20"
            >
              <Image
                src={screenImage}
                alt={`${APP_NAME} podium preview`}
                width={2456}
                height={3109}
                quality={80}
                loading="lazy"
                sizes="420px"
                className="w-auto h-[54svh] xl:h-[64svh] max-h-[90svh] object-contain"
              />
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm text-[#8fb3b3] text-left">{howItWorksLine}</p>
      </RevealOnEnter>
    </section>
  );
}
