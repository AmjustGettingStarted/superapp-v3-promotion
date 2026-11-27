import { Suspense } from "react";
import { verifyInvoiceToken } from "@/lib/verifyInvoiceToken";
import { LandingPage } from "@/components/LandingPage";

interface PageProps {
  params: Promise<{ token: string }>;
}

async function TokenVerificationContent({ params }: PageProps) {
  const { token } = await params;
  const result = await verifyInvoiceToken(token);

  if (result.valid && result.invoiceUrl) {
    return (
      <LandingPage
        verifiedInvoiceUrl={result.invoiceUrl}
        customerName={result.customerName}
      />
    );
  }

  // Invalid or unverified token -> show the normal page exactly like `/`. No error, no popup, no 404.
  return <LandingPage />;
}

export default function TokenPage({ params }: PageProps) {
  return (
    <Suspense fallback={<LandingPage />}>
      <TokenVerificationContent params={params} />
    </Suspense>
  );
}
