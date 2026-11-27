'use client';

import React, { useState } from 'react';
import { TopBar } from '@/components/TopBar';
import { HeroTransitionStage } from '@/components/HeroTransitionStage';
import { Footer } from '@/components/Footer';
import { InvoicePopup } from '@/components/InvoicePopup';

interface LandingPageProps {
  verifiedInvoiceUrl?: string | null;
  customerName?: string | null;
}

export function LandingPage({ verifiedInvoiceUrl, customerName }: LandingPageProps) {
  const [isHeaderVisible, setIsHeaderVisible] = useState(false);

  return (
    <div className="flex-1 w-full flex flex-col bg-[#f6f7fb]">
      {/* If verified token was passed, render the modal popup */}
      {verifiedInvoiceUrl && (
        <InvoicePopup
          invoiceUrl={verifiedInvoiceUrl}
          customerName={customerName || undefined}
        />
      )}

      {/* Sticky header that slides down when hero transition reaches 0.60 progress */}
      <TopBar visible={isHeaderVisible} />

      <main className="flex-1 w-full flex flex-col bg-[#f6f7fb]">
        <HeroTransitionStage onHeaderVisibilityChange={setIsHeaderVisible} />
        <Footer downloadUrl={verifiedInvoiceUrl} />
      </main>
    </div>
  );
}
