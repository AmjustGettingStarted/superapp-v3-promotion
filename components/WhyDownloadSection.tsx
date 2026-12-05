import React from 'react';
import Image from 'next/image';
import { APP_NAME, content } from '@/lib/siteConfig';
import { RevealOnEnter } from '@/components/RevealOnEnter';

export function WhyDownloadSection() {
  const { eyebrow, heading, screenImage, benefits, howItWorksLabel, howItWorksSteps } =
    content.whyDownload;

  return (
    <section
      id="why-download"
      aria-labelledby="why-download-heading"
      className="w-full min-h-[100svh] bg-[#0c4243] text-[#ffffff] flex items-center"
    >
      <RevealOnEnter className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 lg:grid-cols-2 items-center gap-10 lg:gap-12">
          {/* Left Column: Eyebrow, Weight-460 Headline, 01/02/03 Numeral List + Quiet Line */}
          <div className="md:col-span-7 lg:col-span-1 text-left">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#d4c7ff]">
              {eyebrow}
            </span>

            <h2
              id="why-download-heading"
              className="mt-2 text-[30px] sm:text-[40px] lg:text-[49px] font-[460] text-[#ffffff] tracking-[-0.025em] leading-[1.06] max-w-lg"
            >
              {heading}
            </h2>

            <ol className="mt-7 sm:mt-9 border-t border-[#ffffff]/18">
              {benefits.map((item) => (
                <li
                  key={item.numeral}
                  className="py-4 sm:py-5 border-b border-[#ffffff]/18 flex items-baseline gap-5 sm:gap-7"
                >
                  <span className="text-2xl sm:text-3xl font-[460] tracking-[-0.02em] text-[#d4c7ff] shrink-0 tabular-nums">
                    {item.numeral}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-medium text-[#ffffff] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm sm:text-base text-[#f2f0eb]/80 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Quiet single-line How It Works */}
            <p className="mt-5 text-sm text-[#f2f0eb]/75 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-[#ffffff]">{howItWorksLabel}:</span>
              {howItWorksSteps.map((step, index) => (
                <React.Fragment key={step}>
                  <span>{step}</span>
                  {index < howItWorksSteps.length - 1 && (
                    <span aria-hidden="true" className="text-[#d4c7ff]">
                      →
                    </span>
                  )}
                </React.Fragment>
              ))}
            </p>
          </div>

          {/* Right Column: Podium Mockup (oversized up to 90svh on desktop, compact on mobile) */}
          <div className="md:col-span-5 lg:col-span-1 relative flex justify-center items-center w-full">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-x-10 top-8 bottom-0 rounded-t-[24px] border-t border-x border-[#ffffff]/12 bg-[#105051]"
            />
            <Image
              src={screenImage}
              alt={`${APP_NAME} podium showcase`}
              width={2456}
              height={3109}
              quality={80}
              loading="lazy"
              sizes="(max-width: 640px) 270px, (max-width: 1023px) 340px, 680px"
              className="relative z-10 w-full max-w-[270px] sm:max-w-[330px] h-auto object-contain mx-auto lg:max-w-full lg:w-auto lg:h-[85svh] lg:max-h-[90svh]"
            />
          </div>
        </div>
      </RevealOnEnter>
    </section>
  );
}
