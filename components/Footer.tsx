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
    <footer className="w-full bg-[#f8fafc] text-slate-800 border-t border-slate-200/90 py-8 sm:py-10 relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 pb-6 border-b border-slate-200/80 text-center sm:text-left">
          <div className="flex flex-col items-center sm:items-start">
            <Link href="/" className="relative h-8 w-32 mb-2 inline-block">
              <Image
                src="/assets/logos/kalyani-motors.png"
                alt="Kalyani Motors Logo"
                fill
                loading="lazy"
                className="object-contain object-left"
                sizes="128px"
              />
            </Link>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
              {content.footer.tagline}
            </p>
          </div>

          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-white border border-slate-200 hover:border-purple-300 text-xs sm:text-sm font-semibold text-slate-700 hover:text-purple-700 transition-colors"
          >
            <Globe className="w-4 h-4 text-purple-600" aria-hidden="true" />
            <span>Visit Website</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </a>
        </div>

        {downloadUrl && (
          <div className="py-3 text-center sm:text-left">
            <a
              href={downloadUrl}
              download="Kalyani_Motors_Invoice.pdf"
              className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold text-purple-700 hover:text-purple-900 underline underline-offset-4"
            >
              <ShieldCheck className="w-4 h-4 text-purple-600" aria-hidden="true" />
              <span>Download invoice again (PDF)</span>
            </a>
          </div>
        )}

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 text-center sm:text-left">
          <p>{content.footer.copyright}</p>
          <p className="font-medium text-slate-600">{content.footer.dealerTag}</p>
        </div>
      </div>
    </footer>
  );
}
