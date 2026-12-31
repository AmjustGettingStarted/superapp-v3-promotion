import Image from 'next/image';
import { CalendarCheck, Download, User } from 'lucide-react';
import { APP_NAME, QR_IMAGE_SRC, content } from '@/lib/siteConfig';
import { StoreCtaPills } from '@/components/StoreCtaPills';
import { RevealOnEnter } from '@/components/RevealOnEnter';
import './DownloadSection.css';

const stepIcons = [Download, User, CalendarCheck];

function StoreArtwork() {
  return (
    <div className="download-artwork">
      <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute -top-[5%] left-[9%] w-[11%] fill-primary">
        <path d="M24 0C26 19 29 22 48 24C29 26 26 29 24 48C22 29 19 26 0 24C19 22 22 19 24 0Z" />
      </svg>
      <Image
        src="/assets/download-ring.png"
        alt=""
        width={1060}
        height={273}
        unoptimized
        className="absolute left-0 top-[41%] opacity-85 h-[42%] w-full -rotate-[11deg]"
      />
      <Image
        src={content.downloadBlock.screenImage}
        alt={`${APP_NAME} on Google Play and the App Store`}
        width={1584}
        height={1440}
        unoptimized
        className="absolute right-0 top-0 h-full w-[89%]"
      />
    </div>
  );
}

export function DownloadSection() {
  const copy = content.downloadBlock;

  return (
    <section
      id="store-download"
      aria-labelledby="download-block-heading"
      className="download-section z-10 grid min-h-[max(100svh,480px)] content-center border-b border-indigo/10 shadow-[0_24px_50px_-14px_rgba(22,14,53,0.12)]"
    >
      <div className="download-backdrop" aria-hidden="true" />
      <RevealOnEnter className="relative z-10 mx-auto w-full min-w-0 max-w-[1456px]">
        <header className="md:pl-[0.8%]">
          <span className="flex items-center gap-3 text-[clamp(12px,1.1vw,18px)] font-semibold uppercase tracking-[0.2em]">
            {copy.eyebrow}
            <span aria-hidden="true" className="h-[1.5px] w-7 bg-primary" />
          </span>
          <h2
            id="download-block-heading"
            className="mt-[0.36em] text-[clamp(26px,7.2vw,44px)] font-semibold leading-[1.06] tracking-[-0.025em] md:text-[clamp(34px,3.94vw,63px)]"
          >
            {copy.heading}
            <span className="block text-[1.12em] text-primary">{copy.headingAccent}</span>
          </h2>
        </header>

        <div className="download-card">
          <StoreArtwork />
          <div className="download-stub">
            <Image
              src={QR_IMAGE_SRC}
              alt={copy.qrLabel}
              width={184}
              height={184}
              className="w-24 rounded-[18px] bg-white p-2 shadow-[0_8px_24px_-6px_rgba(22,14,53,0.10)] md:w-[57%] lg:p-3"
            />
            <div>
              <p className="font-semibold tracking-tight">{copy.qrLabel}</p>
              <p className="mt-[0.55em] max-w-[12em] text-[max(12px,0.81em)] leading-snug text-secondary">
                {copy.qrHint}
              </p>
            </div>
          </div>
          <div className="download-body">
            <p className="download-caption">{copy.validLabel}</p>
            <h3 className="mt-[0.22em] text-[clamp(21px,6vw,28px)] font-bold leading-[1.1] tracking-[-0.035em] md:text-[2.6vw] min-[1600px]:text-[42px]">
              {copy.ticketHeading}
            </h3>
            <p className="mt-[0.64em] leading-[1.48] tracking-[-0.012em] text-secondary">
              {copy.closer}
            </p>
            <ul className="mt-[0.95em] flex flex-wrap gap-[0.5em] text-[max(12px,0.9em)]">
              {copy.stepChips.map((step, index) => {
                const Icon = stepIcons[index];
                return (
                  <li key={step} className="flex items-center gap-[0.3em] rounded-full bg-[#E5DBFF] px-[0.85em] py-[0.45em] font-medium leading-tight">
                    <Icon aria-hidden="true" className="size-[1.15em]" />
                    {step}
                  </li>
                );
              })}
            </ul>
            <StoreCtaPills />
            <p className="download-caption">{copy.compatibilityLabel}</p>
          </div>
        </div>
      </RevealOnEnter>
    </section>
  );
}
