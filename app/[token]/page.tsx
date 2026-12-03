import { Suspense } from "react";
import { redirect } from "next/navigation";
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

  // Invalid or unverified token -> hard redirect to `/`
  redirect("/");
}

export default function TokenPage({ params }: PageProps) {
  return (
    <Suspense fallback={<LandingPage />}>
      <TokenVerificationContent params={params} />
    </Suspense>
  );
}
