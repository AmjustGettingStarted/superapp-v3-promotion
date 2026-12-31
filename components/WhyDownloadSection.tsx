import { Check, X } from 'lucide-react';
import { content } from '@/lib/siteConfig';
import { RevealOnEnter } from '@/components/RevealOnEnter';

function WaveContours() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1600 850"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full pointer-events-none select-none"
      fill="none"
    >
      <defs>
        <linearGradient id="comparison-wave">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".55" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity=".6" />
        </linearGradient>
      </defs>
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i} stroke="url(#comparison-wave)" strokeWidth={i ? 1 : 3} opacity={i ? 0.65 : 1}>
          <path d={`M620 278 Q1280 ${-60 - i * 11} 1610 ${164 - i * 14}`} />
          <path d={`M780 895 Q230 ${730 - i * 4} -20 ${794 + i * 12}`} />
          <path d={`M670 465 Q180 ${510 + i * 10} -20 ${295 + i * 9}`} />
        </g>
      ))}
      <path d="M1310 901 Q1510 875 1620 703" stroke="white" strokeWidth="2" />
    </svg>
  );
}

function PodiumPreview({ src }: { src: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="80 0 350 490"
      className="pointer-events-none absolute hidden w-auto max-w-[50%] xl:max-w-[54%] max-h-[600px] select-none overflow-hidden lg:-top-20 lg:-right-6 lg:block lg:h-[58svh] xl:-top-24 xl:-right-8 xl:h-[64svh]"
    >
      <defs>
        {/* Coordinates follow the square source artwork. Keep the phone and bolts above the old plinth. */}
        <clipPath id="comparison-phone">
          <path d="M130 0H355L285 322Q278 354 251 351L166 338Q140 334 146 305Z" />
        </clipPath>
        <clipPath id="comparison-bolts">
          <path d="M352 68H430V179H335ZM304 200H373V256H301Z" />
        </clipPath>
        <linearGradient id="podium-metal">
          <stop stopColor="#d7d4ec" />
          <stop offset=".16" stopColor="#faf9ff" />
          <stop offset=".43" stopColor="#d1cfe6" />
          <stop offset=".62" stopColor="#f0edff" />
          <stop offset=".82" stopColor="#b8b5d7" />
          <stop offset="1" stopColor="#f9f8ff" />
        </linearGradient>
        <linearGradient id="podium-reflection" x2="0" y2="1">
          <stop stopColor="#b2a5ef" stopOpacity=".46" />
          <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="podium-top">
          <stop stopColor="#b2acd2" />
          <stop offset=".72" stopColor="#eae8fa" />
          <stop offset="1" stopColor="#fff" />
        </radialGradient>
        <filter id="podium-blur" x="-30%" y="-100%" width="160%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <path id="podium-rim" d="M98 386Q99 395 209 403Q265 408 294 399L372 378Q391 373 391 368" />
      </defs>
      <path d="M98 368H391V462H98Z" fill="url(#podium-reflection)" filter="url(#podium-blur)" />
      <path d="M98 343V386Q99 395 209 403Q265 408 294 399L372 378Q391 373 391 368V325Z" fill="url(#podium-metal)" />
      <path d="M110 337L246 316Q268 312 303 314L373 319Q410 324 372 335L294 356Q265 365 209 360Q60 350 110 337Z" fill="url(#podium-top)" stroke="white" />
      <g fill="none" stroke="white">
        <use href="#podium-rim" strokeWidth="10" filter="url(#podium-blur)" />
        <use href="#podium-rim" strokeWidth="2.5" />
      </g>
      <ellipse cx="232" cy="342" rx="94" ry="8" fill="#38276e" opacity=".5" filter="url(#podium-blur)" />
      <image href={src} width="460" height="460" clipPath="url(#comparison-bolts)" opacity=".68" style={{ filter: 'hue-rotate(-18deg)' }} />
      <image href={src} width="460" height="460" clipPath="url(#comparison-phone)" />
    </svg>
  );
}

export function WhyDownloadSection() {
  const { eyebrow, heading, screenImage, withoutLabel, withoutItems, withLabel, withItems } =
    content.whyDownload;

  return (
    <section
      id="why-download"
      aria-labelledby="why-download-heading"
      className="relative isolate flex min-h-[100svh] w-full items-center overflow-x-clip text-foreground lg:h-[100svh] lg:overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 87% 56%, rgb(167 139 250 / 25%), transparent 56%), linear-gradient(150deg, #F8F6FF, var(--download), var(--ice))',
      }}
    >
      <WaveContours />
      <RevealOnEnter className="relative mx-auto w-full max-w-[1360px] px-5 py-6 sm:px-8 lg:flex lg:h-full lg:flex-col lg:justify-center lg:px-12 lg:py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] xl:text-sm text-primary">{eyebrow}</p>
        <h2
          id="why-download-heading"
          className="mt-2 max-w-2xl text-[28px] font-bold leading-[1.05] tracking-[-0.025em] sm:text-[38px] lg:text-[48px] xl:text-[52px]"
        >
          {heading}
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:mt-7 lg:min-h-[clamp(380px,54svh,480px)] lg:max-h-[min(65svh,610px)] lg:flex-1 lg:grid-cols-12 lg:gap-7">
          <div className="rounded-[20px] border border-lavender/45 bg-white/55 p-5 text-secondary backdrop-blur-md lg:p-9 lg:col-span-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] xl:text-sm">{withoutLabel}</h3>
            <ul className="mt-3 space-y-[clamp(10px,calc(10svh-64px),20px)] lg:mt-6 lg:space-y-6">
              {withoutItems.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-snug sm:text-base xl:text-lg">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-secondary/35">
                    <X className="size-3" aria-hidden="true" />
                  </span>
                  <span className="line-through decoration-secondary/60">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative rounded-[22px] border border-lavender/60 bg-linear-to-br from-white/90 via-ice/85 to-[#E2D6FF]/85 p-5 shadow-[inset_0_0_0_2px_#ffffffcc,0_24px_60px_-15px_rgba(113,57,237,0.18)] backdrop-blur-xl lg:p-9 lg:col-span-7">
            <div className="relative z-10 pr-0 lg:-mr-9 lg:flex lg:h-full lg:flex-col lg:pr-[min(20rem,54%)] xl:pr-[min(360px,43svh)]">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] xl:text-sm text-primary">{withLabel}</h3>
              <ul className="mt-3 space-y-[clamp(10px,calc(10svh-64px),20px)] lg:mt-6 lg:flex lg:flex-1 lg:flex-col lg:justify-between lg:space-y-6">
                {withItems.map(({ title, description }) => (
                  <li key={title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                      <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="text-balance text-base font-bold leading-tight tracking-tight xl:text-[clamp(20px,2.5svh,23px)]">{title}</h4>
                      <p className="mt-1 text-sm leading-snug text-secondary xl:text-[clamp(16px,2svh,18px)]">{description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <PodiumPreview src={screenImage} />
          </div>
        </div>
      </RevealOnEnter>
    </section>
  );
}
