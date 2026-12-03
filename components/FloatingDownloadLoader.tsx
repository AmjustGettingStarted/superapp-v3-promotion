'use client';

import dynamic from 'next/dynamic';

const FloatingDownload = dynamic(
  () => import('./FloatingDownload').then((mod) => mod.FloatingDownload),
  { ssr: false }
);

export function FloatingDownloadLoader() {
  return <FloatingDownload />;
}
