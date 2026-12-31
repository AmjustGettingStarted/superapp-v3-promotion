'use client';

import React, { useSyncExternalStore } from 'react';
import { APP_NAME, APP_STORE_URL, PLAY_STORE_URL } from '@/lib/siteConfig';

type ClientOS = 'ios' | 'android' | 'other';

const emptySubscribe = () => () => {};
function getClientOS(): ClientOS {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  return 'other';
}

function AppleStoreIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.67-.82 1.13-1.96.99-3.12-1.01.05-2.24.69-2.94 1.51-.62.72-1.16 1.88-1.02 3 .01 0 .07.01.12.01 1.05 0 2.18-.58 2.85-1.4z" />
    </svg>
  );
}

function GooglePlayTriangleIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.609 1.814L13.793 12 3.61 22.186A2.25 2.25 0 0 1 3 20.625V3.375c0-.621.252-1.217.609-1.561z"
        fill="#00D2FF"
      />
      <path
        d="M17.18 8.613L13.793 12l3.387 3.387 3.83-2.176c1.08-.613 1.08-1.809 0-2.422l-3.83-2.176z"
        fill="#FFC107"
      />
      <path
        d="M13.793 12L3.609 1.814c.34-.34.82-.53 1.341-.234l12.23 6.945L13.793 12z"
        fill="#00E676"
      />
      <path
        d="M13.793 12l3.387 3.475-12.23 6.945c-.521.296-1.001.106-1.341-.234L13.793 12z"
        fill="#FF3D57"
      />
    </svg>
  );
}

export function StoreCtaPills() {
  const os = useSyncExternalStore<ClientOS>(emptySubscribe, getClientOS, () => 'other');

  const applePill = {
    id: 'apple',
    href: APP_STORE_URL,
    ariaLabel: `Download ${APP_NAME} on the App Store`,
    eyebrow: 'DOWNLOAD ON THE',
    title: 'App Store',
    icon: <AppleStoreIcon className="w-5 h-5 shrink-0" />,
  };

  const playPill = {
    id: 'play',
    href: PLAY_STORE_URL,
    ariaLabel: `Get ${APP_NAME} on Google Play`,
    eyebrow: 'GET IT ON',
    title: 'Google Play',
    icon: <GooglePlayTriangleIcon className="w-5 h-5 shrink-0" />,
  };

  const orderedPills = os === 'android' ? [playPill, applePill] : [applePill, playPill];

  return (
    <div className="mt-4 md:mt-5 grid grid-cols-2 max-[359px]:grid-cols-1 gap-2.5 sm:gap-3 w-full md:flex md:flex-wrap md:w-auto md:justify-start">
      {orderedPills.map((pill) => (
        <a
          key={pill.id}
          href={pill.href}
          target={pill.href === '#' ? undefined : '_blank'}
          rel={pill.href === '#' ? undefined : 'noopener noreferrer'}
          aria-label={pill.ariaLabel}
          className="inline-flex items-center justify-center gap-2.5 min-h-[48px] h-12 rounded-full px-4 sm:px-5 py-2 bg-indigo text-on-dark hover:bg-royal first:bg-primary first:text-on-primary first:hover:bg-primary-hover transition-transform duration-150 active:scale-[0.98] motion-reduce:transition-none whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {pill.icon}
          <span className="flex flex-col text-left leading-none gap-0.5">
            <span className="text-[9px] font-medium uppercase tracking-wider whitespace-nowrap">
              {pill.eyebrow}
            </span>
            <span className="text-sm font-medium tracking-tight whitespace-nowrap">
              {pill.title}
            </span>
          </span>
        </a>
      ))}
    </div>
  );
}
