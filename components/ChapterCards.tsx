'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { content, type ChapterCardItem, type ChapterTheme } from '@/lib/siteConfig';

const THEME_STYLES: Record<
  ChapterTheme,
  {
    card: string;
    title: string;
    description: string;
    stroke: string;
    fraction: string;
  }
> = {
  wine: {
    card: 'bg-[#421d24] text-[#f2f0eb]',
    title: 'text-[#f2f0eb]',
    description: 'text-[#f2f0eb]/80',
    stroke: '#d4c7ff',
    fraction: 'text-[#d4c7ff]/75',
  },
  lilac: {
    card: 'bg-[#d4c7ff] text-[#292827]',
    title: 'text-[#292827]',
    description: 'text-[#292827]/80',
    stroke: '#421d24',
    fraction: 'text-[#421d24]/70',
  },
  white: {
    card: 'bg-[#ffffff] border border-[#e3e3e2] text-[#292827]',
    title: 'text-[#292827]',
    description: 'text-[#666666]',
    stroke: '#421d24',
    fraction: 'text-[#421d24]/70',
  },
  lagoon: {
    card: 'bg-[#0c4243] text-[#f2f0eb]',
    title: 'text-[#f2f0eb]',
    description: 'text-[#f2f0eb]/80',
    stroke: '#d4c7ff',
    fraction: 'text-[#d4c7ff]/75',
  },
  ink: {
    card: 'bg-[#292827] text-[#f2f0eb]',
    title: 'text-[#f2f0eb]',
    description: 'text-[#f2f0eb]/80',
    stroke: '#d4c7ff',
    fraction: 'text-[#d4c7ff]/75',
  },
};

function ChapterCardBody({
  item,
  totalCount,
  isDesktopStaggered = false,
  isTaller = false,
}: {
  item: ChapterCardItem;
  totalCount: number;
  isDesktopStaggered?: boolean;
  isTaller?: boolean;
}) {
  const styles = THEME_STYLES[item.theme];
  const totalStr = String(totalCount).padStart(2, '0');

  return (
    <div
      className={`group relative overflow-hidden rounded-[20px] px-5 pt-5 pb-0 flex flex-col justify-between ${
        styles.card
      } ${
        isDesktopStaggered
          ? isTaller
            ? 'h-[456px] mt-0'
            : 'h-[416px] mt-8'
          : 'w-[78vw] max-w-[320px] h-[440px] sm:h-[460px] shrink-0 snap-start'
      }`}
    >
      <div className="relative z-10 text-left">
        <div className="flex items-baseline gap-1.5">
          <span
            className="text-[46px] lg:text-[48px] font-[460] leading-none tracking-[-0.03em] tabular-nums select-none"
            style={{
              color: 'transparent',
              WebkitTextStroke: `1px ${styles.stroke}`,
            }}
          >
            {item.numeral}
          </span>
          <span className={`text-xs font-medium tabular-nums ${styles.fraction}`}>
            / {totalStr}
          </span>
        </div>

        <h3
          className={`mt-3 text-[18px] lg:text-[17px] font-[540] leading-[1.2] tracking-[-0.015em] ${styles.title}`}
        >
          {item.title}
        </h3>

        <p className={`mt-1.5 text-sm lg:text-[13px] leading-[1.4] ${styles.description}`}>
          {item.description}
        </p>
      </div>

      {/* Bottom cropped phone: ~65% visible, bottom ~35% bleeds out of card overflow-hidden */}
      <div className="mt-auto pt-4 flex justify-center pointer-events-none">
        <div
          className={`relative shrink-0 ${
            isDesktopStaggered
              ? 'w-[162px] xl:w-[172px] -mb-[126px] transition-transform duration-200 ease-out group-hover:-translate-y-2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0'
              : 'w-[192px] -mb-[142px]'
          }`}
        >
          <Image
            src={item.cardImage}
            alt={item.title}
            width={item.imageWidth}
            height={item.imageHeight}
            loading="lazy"
            sizes={isDesktopStaggered ? '(max-width: 1280px) 162px, 172px' : '192px'}
            className="w-full h-auto object-contain select-none"
          />
        </div>
      </div>
    </div>
  );
}

export function ChapterCards({ isInteractive = true }: { isInteractive?: boolean }) {
  const chapters = content.features.chapters;
  const totalCount = chapters.length;
  const stripRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  // IntersectionObserver drives the 5-item progress indicator on mobile (zero scroll-position math)
  useEffect(() => {
    const root = stripRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapterIndex);
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      {
        root,
        threshold: 0.6,
      }
    );

    cardRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full">
      {/* Mobile / Tablet (< 1024px): Horizontal CSS scroll-snap strip with peeking next card */}
      <div className="lg:hidden">
        <div
          ref={stripRef}
          aria-label="App feature chapters"
          className="flex overflow-x-auto snap-x snap-mandatory scroll-pl-5 pl-5 pr-[18vw] gap-[12px] no-scrollbar"
        >
          {chapters.map((item, idx) => (
            <div
              key={`mob-chapter-${item.id}`}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              data-chapter-index={idx}
              className="shrink-0 snap-start"
            >
              <ChapterCardBody item={item} totalCount={totalCount} />
            </div>
          ))}
        </div>

        {/* 5-item progress indicator driven by IntersectionObserver */}
        <div
          className="mt-5 flex items-center justify-center gap-2"
          aria-label={`Showing chapter ${activeIndex + 1} of ${totalCount}`}
        >
          {chapters.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`prog-${item.id}`}
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                aria-label={`Jump to chapter ${item.numeral}: ${item.title}`}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => {
                  cardRefs.current[idx]?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'start',
                  });
                }}
                className="min-h-[44px] px-1 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#421d24] rounded-full"
              >
                <span
                  className={`block h-2 rounded-full transition-[width,background-color] duration-200 ${
                    isActive ? 'w-7 bg-[#421d24]' : 'w-2 bg-[#292827]/25'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop (>= 1024px): Staggered 5-card grid visible all at once (no carousel, no fan) */}
      <div className="hidden lg:grid lg:grid-cols-5 lg:gap-4 xl:gap-5 lg:items-start max-w-[1200px] mx-auto px-8">
        {chapters.map((item, idx) => (
          <ChapterCardBody
            key={`desk-chapter-${item.id}`}
            item={item}
            totalCount={totalCount}
            isDesktopStaggered
            isTaller={idx % 2 === 0}
          />
        ))}
      </div>
    </div>
  );
}
