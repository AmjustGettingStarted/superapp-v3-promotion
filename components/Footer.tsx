import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Globe, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { WEBSITE_URL, content } from '@/lib/siteConfig';

interface FooterProps {
  downloadUrl?: string | null;
}

export function Footer({ downloadUrl }: FooterProps) {
  return (
    <footer
      id="site-footer"
      className="sticky bottom-0 z-0 w-full shrink-0 bg-linear-to-b from-[#EDE6FF] via-[#F7F4FF] to-white px-5 py-7 text-indigo motion-reduce:relative has-focus-visible:relative sm:px-[4%] sm:py-10"
    >
      <div className="max-w-[1456px] mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
        {/* Left: Kalyani Logo | Tagline + Re-download link + Copyright */}
        <div className="flex flex-col items-start text-left">
          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/"
              className="relative h-11 w-20 shrink-0 rounded-md focus-visible:outline-focus sm:w-28"
            >
              <Image
                src="/assets/logos/kalyani-motors.png"
                alt="Kalyani Motors Logo"
                fill
                loading="lazy"
                className="object-contain object-left"
                sizes="112px"
              />
            </Link>

            <div aria-hidden="true" className="h-9 w-px shrink-0 bg-indigo/15" />

            <p className="max-w-[25em] text-xs leading-relaxed sm:text-sm lg:text-base">
              {content.footer.tagline}
            </p>
          </div>

          {downloadUrl && (
            <a
              href={downloadUrl}
              download="Kalyani_Motors_Invoice.pdf"
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-royal underline underline-offset-4 hover:text-indigo focus-visible:outline-focus sm:mt-4 lg:text-base"
            >
              <ShieldCheck className="size-4 text-violet" aria-hidden="true" />
              Download invoice again (PDF)
            </a>
          )}

          <p className="mt-4 text-xs text-secondary sm:mt-5 lg:text-sm">
            {content.footer.copyright}
          </p>
        </div>

        {/* Right: Maruti Suzuki Logo, Authorised Dealer Tag & Visit Website CTA */}
        <div className="flex flex-col items-start w-full shrink-0 border-t border-indigo/10 pt-5 md:w-auto md:items-end md:border-0 md:pt-0">
          <div className="relative h-6 w-40 lg:w-48">
            <Image
              src="/assets/logos/maruti-suzuki.png"
              alt="Maruti Suzuki"
              fill
              loading="lazy"
              className="object-contain object-left md:object-right"
              sizes="192px"
            />
          </div>

          <p className="mt-1.5 text-xs text-secondary lg:text-sm">
            Authorised Dealer <span className="mx-1 text-royal">•</span> Arena &amp; Nexa
          </p>

          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-[16px] border border-indigo/15 bg-white/80 px-5 text-sm font-semibold text-indigo transition-colors hover:border-violet hover:bg-white focus-visible:outline-focus lg:min-h-12"
          >
            <Globe className="size-4 text-royal" aria-hidden="true" />
            <span>Visit Website</span>
            <ArrowUpRight className="size-4 text-royal" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
