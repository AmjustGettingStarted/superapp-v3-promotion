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
    <footer className="relative w-full bg-[#0f172a] text-slate-300 border-t border-white/10 py-6 sm:py-8 px-5 sm:px-6 lg:px-8 shrink-0 overflow-hidden">
      {/* Subtle bottom-right horizon accent matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_100%,rgba(37,99,235,0.22),transparent_60%)]"
      />

      <div className="relative z-10 max-w-6xl mx-auto flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6">
        {/* Left: Kalyani Logo | Tagline + Copyright */}
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
            <Link href="/" className="relative h-8 w-28 inline-block shrink-0">
              <Image
                src="/assets/logos/kalyani-motors-white.png"
                alt="Kalyani Motors Logo"
                fill
                loading="lazy"
                className="object-contain object-center sm:object-left"
                sizes="112px"
              />
            </Link>

            <div aria-hidden="true" className="hidden sm:block h-8 w-px bg-white/15 shrink-0" />

            <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed max-w-xs">
              {content.footer.tagline}
            </p>
          </div>

          {downloadUrl && (
            <div className="mt-3">
              <a
                href={downloadUrl}
                download="Kalyani_Motors_Invoice.pdf"
                className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold text-purple-300 hover:text-purple-200 underline underline-offset-4"
              >
                <ShieldCheck className="w-4 h-4 text-purple-400" aria-hidden="true" />
                <span>Download invoice again (PDF)</span>
              </a>
            </div>
          )}

          <p className="mt-4 sm:mt-5 text-[11px] sm:text-xs text-slate-400">
            {content.footer.copyright}
          </p>
        </div>

        {/* Right: Maruti Suzuki Logo, Authorised Dealer Tag & Visit Website CTA */}
        <div className="flex flex-col items-center sm:items-end text-center sm:text-right shrink-0">
          <div className="relative h-5 w-36">
            <Image
              src="/assets/logos/maruti-suzuki-white.png"
              alt="Maruti Suzuki"
              fill
              loading="lazy"
              className="object-contain object-center sm:object-right"
              sizes="144px"
            />
          </div>

          <p className="mt-1.5 text-xs text-slate-300">
            Authorised Dealer <span className="mx-1 text-slate-500">•</span> Arena &amp; Nexa
          </p>

          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-xl bg-white/5 border border-white/15 hover:border-purple-400/60 text-xs font-semibold text-slate-100 hover:text-white transition-colors"
          >
            <Globe className="w-4 h-4 text-purple-400" aria-hidden="true" />
            <span>Visit Website</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
