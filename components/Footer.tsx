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
      className="relative w-full bg-[#421d24] text-[#f2f0eb] border-t border-[#f2f0eb]/15 py-8 sm:py-10 px-5 sm:px-8 shrink-0"
    >
      <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-end justify-between gap-8">
        {/* Left: Kalyani Logo | Tagline + Re-download link + Copyright */}
        <div className="flex flex-col items-start text-left">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
            <Link
              href="/"
              className="relative h-8 w-28 inline-block shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4c7ff] rounded-md"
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

            <div aria-hidden="true" className="hidden sm:block h-8 w-px bg-[#f2f0eb]/20 shrink-0" />

            <p className="text-sm text-[#f2f0eb]/80 leading-relaxed max-w-xs">
              {content.footer.tagline}
            </p>
          </div>

          {downloadUrl && (
            <div className="mt-4">
              <a
                href={downloadUrl}
                download="Kalyani_Motors_Invoice.pdf"
                className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[#d4c7ff] hover:text-[#ffffff] underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4c7ff] rounded-md"
              >
                <ShieldCheck className="w-4 h-4 text-[#d4c7ff]" aria-hidden="true" />
                <span>Download invoice again (PDF)</span>
              </a>
            </div>
          )}

          <p className="mt-4 sm:mt-5 text-xs text-[#f2f0eb]/65">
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

          <p className="mt-1.5 text-xs text-[#f2f0eb]/80">
            Authorised Dealer <span className="mx-1 text-[#f2f0eb]/40">•</span> Arena &amp; Nexa
          </p>

          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-[16px] bg-[#421d24] border border-[#f2f0eb]/25 hover:border-[#d4c7ff] hover:bg-[#f2f0eb]/10 text-xs font-medium text-[#f2f0eb] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4c7ff]"
          >
            <Globe className="w-4 h-4 text-[#d4c7ff]" aria-hidden="true" />
            <span>Visit Website</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#f2f0eb]/70" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
