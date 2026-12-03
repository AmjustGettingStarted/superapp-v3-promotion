import React from 'react';
import { CalendarCheck2, KeyRound, Layers, Bell, ChevronRight } from 'lucide-react';
import { PhoneFrame } from './PhoneFrame';
import { APP_NAME, content, type BenefitIconKey } from '@/lib/siteConfig';

const ICONS: Record<BenefitIconKey, React.ComponentType<{ className?: string }>> = {
  calendar: CalendarCheck2,
  key: KeyRound,
  layers: Layers,
  bell: Bell,
};

export function WhyDownloadSection() {
  const { headingPrefix, headingAccent, subheading, cards, howItWorksLabel, steps } =
    content.whyDownload;

  return (
    <section
      id="why-download"
      aria-labelledby="why-download-heading"
      className="w-full bg-white border-t border-slate-200/80 py-14 sm:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto">
        {/* Top Row: Editorial Headline + 2x2 Benefits (Left) & Phone Showcase (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column */}
          <div className="lg:col-span-8">
            <h2
              id="why-download-heading"
              className="text-3xl sm:text-4xl lg:text-[42px] font-black text-slate-900 tracking-tight leading-[1.12] max-w-xl"
            >
              {headingPrefix}{' '}
              <span className="font-serif italic font-bold text-purple-700">
                {headingAccent}
              </span>
            </h2>

            <p className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              {subheading}
            </p>

            {/* 2x2 Benefit Grid with Icon | Vertical Hairline | Text */}
            <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
              {cards.map((card, index) => {
                const Icon = ICONS[card.icon];
                const isTopRow = index < 2;
                const isLastItem = index === cards.length - 1;

                return (
                  <article
                    key={card.id}
                    className={`py-5 flex items-start gap-4 ${
                      !isLastItem ? 'border-b border-slate-200/80' : ''
                    } ${!isTopRow ? 'sm:border-b-0 sm:pt-6' : ''}`}
                  >
                    <div className="pt-0.5 text-slate-700 shrink-0">
                      <Icon className="w-6 h-6 stroke-[1.6]" aria-hidden="true" />
                    </div>

                    <div
                      aria-hidden="true"
                      className="w-px self-stretch bg-slate-200/90 shrink-0"
                    />

                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right Column: Phone Mockup on Minimal Architectural Plinth (Desktop) */}
          <div className="hidden lg:flex lg:col-span-4 justify-center items-end relative pt-4">
            <div className="relative flex flex-col items-center">
              <div className="relative z-10 w-[210px] -mb-6">
                <PhoneFrame
                  screenImage="/assets/screens/home.png"
                  alt={`${APP_NAME} overview screen`}
                  priority={false}
                  isCenter
                  className="w-full"
                />
              </div>

              {/* Clean architectural plinth base */}
              <div
                aria-hidden="true"
                className="w-64 h-16 rounded-t-xl bg-gradient-to-b from-slate-200/90 via-slate-200/60 to-slate-100/20 border-t border-x border-slate-300/60 shadow-[0_-4px_20px_rgba(15,23,42,0.04)]"
              />
            </div>
          </div>
        </div>

        {/* Bottom Row: Compact 3-Step "How it works" Strip */}
        <div className="mt-10 sm:mt-12 pt-7 border-t border-slate-200/90 flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-8">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 shrink-0 lg:w-36">
            {howItWorksLabel}
          </h3>

          <ol className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-4">
            {steps.map((item, idx) => (
              <li key={item.step} className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-full border border-purple-300 bg-purple-50/60 text-purple-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {item.step}
                  </span>
                  <div className="min-w-0">
                    <span className="block text-sm font-bold text-slate-900 leading-snug">
                      {item.title}
                    </span>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-600 leading-snug">
                      {item.description}
                    </p>
                  </div>
                </div>

                {idx < steps.length - 1 && (
                  <ChevronRight
                    className="hidden sm:block w-4 h-4 text-slate-400 shrink-0 mt-2"
                    aria-hidden="true"
                  />
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
