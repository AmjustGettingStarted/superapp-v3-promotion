import React from 'react';
import Image from 'next/image';
import { APP_NAME, content } from '@/lib/siteConfig';

export function WhyDownloadSection() {
  const { eyebrow, heading, screenImage, benefits, howItWorksLabel, howItWorksSteps } =
    content.whyDownload;

  return (
    <section
      id="why-download"
      aria-labelledby="why-download-heading"
      className="w-full min-h-[100svh] bg-white flex flex-col justify-center lg:min-h-screen lg:flex lg:items-center"
    >
      <div className="w-full max-w-6xl mx-auto px-6 md:px-10 py-10 sm:py-14 flex flex-col justify-center lg:max-w-[1440px] lg:px-12 lg:py-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:grid-cols-2 lg:items-center lg:gap-8">
          {/* Left Column: Eyebrow, Bold Headline, 3 Numeral Benefits + Quiet 1-Line Strip */}
          <div className="md:col-span-7 lg:col-span-1 lg:max-w-xl lg:w-full lg:mx-auto">
            <span className="text-[11px] font-bold uppercase tracking-widest text-purple-700">
              {eyebrow}
            </span>

            <h2
              id="why-download-heading"
              className="mt-1.5 text-2xl sm:text-4xl lg:text-[42px] font-black text-slate-900 tracking-tight leading-[1.1] max-w-lg"
            >
              {heading}
            </h2>

            <ol className="mt-5 sm:mt-8 border-t border-slate-200">
              {benefits.map((item) => (
                <li
                  key={item.numeral}
                  className="py-3.5 sm:py-5 border-b border-slate-200 flex items-baseline gap-4 sm:gap-6"
                >
                  <span className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-purple-700 shrink-0 tabular-nums">
                    {item.numeral}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Quiet single-line How It Works */}
            <p className="mt-4 sm:mt-5 text-xs sm:text-sm text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold text-slate-700">{howItWorksLabel}:</span>
              {howItWorksSteps.map((step, index) => (
                <React.Fragment key={step}>
                  <span>{step}</span>
                  {index < howItWorksSteps.length - 1 && (
                    <span aria-hidden="true" className="text-slate-400">
                      →
                    </span>
                  )}
                </React.Fragment>
              ))}
            </p>
          </div>

          {/* Right Column: Podium Phone Mockup */}
          <div className="md:col-span-5 lg:col-span-1 flex justify-center lg:w-full">
            <Image
              src={screenImage}
              alt={`${APP_NAME} podium showcase`}
              width={2456}
              height={3109}
              quality={80}
              loading="lazy"
              sizes="(max-width: 640px) 340px, (max-width: 1023px) 380px, 720px"
              className="w-full max-w-[340px] sm:max-w-[380px] h-auto object-contain mx-auto lg:max-w-full lg:w-auto lg:h-[88vh] lg:max-h-[90vh]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
