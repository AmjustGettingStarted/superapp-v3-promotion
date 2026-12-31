'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { content } from '@/lib/siteConfig';

export function ChapterCards({ isInteractive = true }: { isInteractive?: boolean }) {
  const chapters = content.features.chapters;
  const stripRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="relative min-h-0 w-full">
      {/* Leave enough trailing space for the last card to snap even on wide tablets. */}
      <div
        ref={stripRef}
        role="group"
        aria-label="App feature chapters"
        onScroll={({ currentTarget: strip }) => {
          const [first, second] = strip.children as HTMLCollectionOf<HTMLElement>;
          const step = second.offsetLeft - first.offsetLeft;
          if (step > 0) {
            setActiveIndex(Math.max(0, Math.min(chapters.length - 1, Math.round(strip.scrollLeft / step))));
          }
        }}
        className="relative flex snap-x snap-mandatory motion-safe:scroll-smooth gap-4 overflow-x-auto scroll-pl-(--gutter) pl-(--gutter) pr-[calc(100%_-_var(--gutter)_-_min(78vw,310px))] pt-[3svh] pb-7 no-scrollbar lg:mx-auto lg:grid lg:w-[87%] lg:max-w-[1320px] lg:grid-cols-5 lg:items-start lg:overflow-visible lg:p-0 lg:[--card-height:min(68svh,38vw,580px)]"
      >
        {chapters.map((item, idx) => (
          <article
            key={item.id}
            className={`group relative flex h-[min(64svh,calc(100svh_-_242px),610px)] w-[78vw] max-w-[310px] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] border border-white/90 bg-linear-to-b from-white/90 via-[#F6F2FF]/82 to-[#E5DBFF]/78 px-5 pt-5 shadow-[0_20px_48px_-14px_rgba(72,32,168,0.16)] ring-1 ring-lavender/25 backdrop-blur-xl even:via-[#E4F2FF]/85 even:to-[#DCE5FF]/80 lg:w-full lg:max-w-none lg:px-[min(1.45vw,22px)] lg:pt-[min(2.8svh,26px)] ${
              idx % 2 === 0
                ? 'lg:mt-0 lg:h-(--card-height)'
                : 'lg:mt-8 lg:h-[calc(var(--card-height)_-_40px)]'
            }`}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[linear-gradient(130deg,transparent_52%,#ffffffa6_68%,#a78bfa18_68.5%,transparent_78%)] [mask-image:linear-gradient(black,transparent)]" />
            <div className="relative shrink-0 text-left">
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="text-[38px] font-bold leading-none tracking-[-0.03em] text-royal lg:text-[42px]">
                  {item.numeral}
                </span>
                <span className="text-xs font-medium text-secondary">
                  / {String(chapters.length).padStart(2, '0')}
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold leading-[1.2] tracking-[-0.015em] text-indigo lg:text-[clamp(16px,1.43vw,22px)]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-[15px] leading-[1.4] text-secondary lg:text-[clamp(13px,1.12vw,17px)]">
                {item.description}
              </p>
            </div>
            <Image
              src={item.cardImage}
              alt={item.title}
              width={item.imageWidth}
              height={item.imageHeight}
              sizes="(min-width: 1024px) min(15vw, 210px), min(67vw, 268px)"
              className="pointer-events-none relative mt-5 h-auto w-full shrink-0 select-none drop-shadow-[0_14px_26px_rgba(22,14,53,0.14)] motion-safe:transition-transform motion-safe:duration-300 lg:motion-safe:group-hover:-translate-y-2"
            />
          </article>
        ))}
      </div>

      <div
        className="-mt-3 flex items-center justify-center gap-2 lg:hidden"
        role="group"
        aria-label={`Showing chapter ${activeIndex + 1} of ${chapters.length}`}
      >
        {chapters.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            tabIndex={isInteractive ? 0 : -1}
            aria-label={`Jump to chapter ${item.numeral}: ${item.title}`}
            aria-current={idx === activeIndex ? 'step' : undefined}
            onClick={() => {
              const strip = stripRef.current;
              if (!strip) return;
              const cards = strip.children as HTMLCollectionOf<HTMLElement>;
              strip.scrollTo({ left: cards[idx].offsetLeft - cards[0].offsetLeft });
            }}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-full px-1 focus-visible:ring-2 focus-visible:ring-focus"
          >
            <span
              className={`block h-2 rounded-full motion-safe:transition-[width,background-color] motion-safe:duration-200 ${
                idx === activeIndex ? 'w-7 bg-violet' : 'w-2 bg-indigo/20'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
