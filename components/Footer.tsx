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
    <footer className="w-full bg-[#0f172a] text-slate-300 border-t border-white/10 py-5 sm:py-6 px-5 sm:px-6 lg:px-8 shrink-0">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-white/10 text-center sm:text-left">
          <div className="flex flex-col items-center sm:items-start">
            <Link href="/" className="relative h-7 w-28 mb-1.5 inline-block">
              <Image
                src="/assets/logos/kalyani-motors-white.png"
                alt="Kalyani Motors Logo"
                fill
                loading="lazy"
                className="object-contain object-center sm:object-left"
                sizes="112px"
              />
            </Link>
            <p className="text-xs text-slate-400 max-w-sm">{content.footer.tagline}</p>
          </div>

          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-white/5 border border-white/15 hover:border-purple-400/60 text-xs font-semibold text-slate-100 hover:text-white transition-colors"
          >
            <Globe className="w-4 h-4 text-purple-400" aria-hidden="true" />
            <span>Visit Website</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </a>
        </div>

        {downloadUrl && (
          <div className="pt-3 text-center sm:text-left">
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

        <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-400 text-center sm:text-left">
          <p>{content.footer.copyright}</p>
          <p className="font-medium text-slate-300">{content.footer.dealerTag}</p>
        </div>
      </div>
    </footer>
  );
}
