import React from 'react';
import { PinnedStage } from '@/components/PinnedStage';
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
  const downloadFinale = (
    <div id="download-section" className="flex flex-col justify-between bg-background overflow-x-clip">
      <DownloadSection />
      <Footer downloadUrl={verifiedInvoiceUrl} />
    </div>
  );

  return (
    <div className="flex-1 w-full flex flex-col bg-background">
      {verifiedInvoiceUrl && (
        <InvoicePopup
          invoiceUrl={verifiedInvoiceUrl}
          customerName={customerName || undefined}
        />
      )}

      <main className="flex-1 w-full flex flex-col bg-background">
        <PinnedStage
          whyDownloadSlot={<WhyDownloadSection />}
          downloadSlot={downloadFinale}
        />
      </main>

      <FloatingDownloadLoader />
    </div>
  );
}
