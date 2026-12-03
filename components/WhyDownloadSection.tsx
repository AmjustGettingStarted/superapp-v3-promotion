import React from 'react';
import { CarFront, Wrench, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { content, type BenefitIconKey } from '@/lib/siteConfig';

const ICONS: Record<BenefitIconKey, React.ComponentType<{ className?: string }>> = {
  car: CarFront,
  wrench: Wrench,
  shield: ShieldCheck,
  sparkles: Sparkles,
};

export function WhyDownloadSection() {
  const { eyebrow, heading, subheading, cards, howItWorksLabel, steps } = content.whyDownload;

  return (
    <section
      id="why-download"
      aria-labelledby="why-download-heading"
      className="w-full bg-white border-t border-slate-200/80 py-14 sm:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto">
        <div className="max-w-2xl mx-auto text-center">
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-purple-700">
            {eyebrow}
          </span>
          <h2
            id="why-download-heading"
            className="mt-1.5 text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight"
          >
            {heading}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
            {subheading}
          </p>
        </div>

        {/* 4 Benefit Outcome Cards */}
        <div className="mt-8 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {cards.map((card) => {
            const Icon = ICONS[card.icon];
            return (
              <article
                key={card.id}
                className="rounded-2xl bg-[#f8fafc] border border-slate-200/80 p-5 sm:p-6 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-purple-100/80 text-purple-700 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Compact 3-Step How It Works Strip */}
        <div className="mt-8 sm:mt-10 rounded-2xl bg-purple-50/70 border border-purple-200/60 p-4 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-purple-700 text-center sm:text-left mb-3 sm:mb-4">
            {howItWorksLabel}
          </p>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {steps.map((item, idx) => (
              <li key={item.step} className="flex items-start gap-3 relative">
                <span className="w-7 h-7 rounded-full bg-purple-700 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {item.step}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-900">{item.title}</span>
                    {idx < steps.length - 1 && (
                      <ArrowRight
                        className="hidden sm:inline-block w-3.5 h-3.5 text-purple-400"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-snug mt-0.5">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
