import React from 'react';
import { HeroTransitionStage } from '@/components/HeroTransitionStage';
import { WhyDownloadSection } from '@/components/WhyDownloadSection';
import { DownloadSection } from '@/components/DownloadSection';
import { Footer } from '@/components/Footer';
import { InvoicePopup } from '@/components/InvoicePopup';
import { FloatingDownloadLoader } from '@/components/FloatingDownloadLoader';

interface LandingPageProps {
  verifiedInvoiceUrl?: string | null;
  customerName?: string | null;
}

export function LandingPage({ verifiedInvoiceUrl, customerName }: LandingPageProps) {
  return (
    <div className="flex-1 w-full flex flex-col bg-[#f6f7fb]">
      {verifiedInvoiceUrl && (
        <InvoicePopup
          invoiceUrl={verifiedInvoiceUrl}
          customerName={customerName || undefined}
        />
      )}

      <main className="flex-1 w-full flex flex-col bg-[#f6f7fb]">
        <HeroTransitionStage />
        <WhyDownloadSection />
        <DownloadSection />
        <Footer downloadUrl={verifiedInvoiceUrl} />
      </main>

      <FloatingDownloadLoader />
    </div>
  );
}
