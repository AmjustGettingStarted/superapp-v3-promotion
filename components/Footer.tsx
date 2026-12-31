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
      className="relative w-full bg-indigo text-on-dark border-t border-lavender/25 py-8 sm:py-10 px-5 sm:px-8 shrink-0"
    >
      <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-end justify-between gap-8">
        {/* Left: Kalyani Logo | Tagline + Re-download link + Copyright */}
        <div className="flex flex-col items-start text-left">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
            <Link
              href="/"
              className="relative h-8 w-28 inline-block shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-dark focus-visible:ring-offset-2 focus-visible:ring-offset-indigo rounded-md"
            >
              <Image
                src="/assets/logos/kalyani-motors-white.png"
                alt="Kalyani Motors Logo"
                fill
                loading="lazy"
                className="object-contain object-left"
                sizes="112px"
              />
            </Link>

            <div aria-hidden="true" className="hidden sm:block h-8 w-px bg-lavender/40 shrink-0" />

            <p className="text-sm text-muted-dark leading-relaxed max-w-xs">
              {content.footer.tagline}
            </p>
          </div>

          {downloadUrl && (
            <div className="mt-4">
              <a
                href={downloadUrl}
                download="Kalyani_Motors_Invoice.pdf"
                className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-lavender hover:text-surface underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-dark focus-visible:ring-offset-2 focus-visible:ring-offset-indigo rounded-md"
              >
                <ShieldCheck className="w-4 h-4 text-lavender" aria-hidden="true" />
                <span>Download invoice again (PDF)</span>
              </a>
            </div>
          )}

          <p className="mt-4 sm:mt-5 text-xs text-muted-dark">
            {content.footer.copyright}
          </p>
        </div>

        {/* Right: Maruti Suzuki Logo, Authorised Dealer Tag & Visit Website CTA */}
        <div className="flex flex-col items-start sm:items-end text-left sm:text-right shrink-0">
          <div className="relative h-5 w-36">
            <Image
              src="/assets/logos/maruti-suzuki-white.png"
              alt="Maruti Suzuki"
              fill
              loading="lazy"
              className="object-contain object-left sm:object-right"
              sizes="144px"
            />
          </div>

          <p className="mt-1.5 text-xs text-muted-dark">
            Authorised Dealer <span className="mx-1 text-muted-dark">•</span> Arena &amp; Nexa
          </p>

          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-[16px] bg-indigo border border-lavender/45 hover:border-lavender hover:bg-royal text-xs font-medium text-on-dark transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-dark focus-visible:ring-offset-2 focus-visible:ring-offset-indigo"
          >
            <Globe className="w-4 h-4 text-lavender" aria-hidden="true" />
            <span>Visit Website</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-muted-dark" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
