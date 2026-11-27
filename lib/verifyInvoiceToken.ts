export interface InvoiceVerificationResult {
  valid: boolean;
  invoiceUrl?: string;
  customerName?: string;
}

/**
 * Server-side token verification function
 *
 * Verifies invoice retrieval tokens passed in the URL (e.g. /[token]).
 * Traffic usually arrives from a WhatsApp message sent to a customer after payment.
 *
 * TODO (Real API Contract):
 * When deploying to production with the backend billing/ERP system:
 * 1. Set INVOICE_API_BASE_URL in your environment variables (e.g., https://api.kalyanimotors.com/invoices).
 * 2. The endpoint GET `${INVOICE_API_BASE_URL}/verify/${token}` should return:
 *    {
 *      "success": true,
 *      "data": {
 *        "valid": true,
 *        "invoiceUrl": "https://cdn.kalyanimotors.com/invoices/inv_982341.pdf",
 *        "customerName": "Ramesh Kumar"
 *      }
 *    }
 * 3. Handle token expiry (e.g., 48 hours validity) and rate limiting.
 */
export async function verifyInvoiceToken(token: string): Promise<InvoiceVerificationResult> {
  if (!token || typeof token !== 'string') {
    return { valid: false };
  }

  const trimmedToken = token.trim();
  const apiBaseUrl = process.env.INVOICE_API_BASE_URL;

  // Real backend verification if INVOICE_API_BASE_URL is configured
  if (apiBaseUrl) {
    try {
      const response = await fetch(`${apiBaseUrl}/verify/${encodeURIComponent(trimmedToken)}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'KalyaniMotors-PromoLanding/3.0',
        },
        cache: 'no-store', // Always verify fresh server-side
      });

      if (!response.ok) {
        return { valid: false };
      }

      const data = await response.json();
      if (data && data.valid && data.invoiceUrl) {
        return {
          valid: true,
          invoiceUrl: data.invoiceUrl,
          customerName: data.customerName,
        };
      }
      return { valid: false };
    } catch (error) {
      console.error('[verifyInvoiceToken] Error contacting invoice API:', error);
      return { valid: false };
    }
  }

  // Development Stub / Mock:
  // If no INVOICE_API_BASE_URL is configured in environment, validate tokens starting with 'demo-'
  if (trimmedToken.toLowerCase().startsWith('demo-')) {
    return {
      valid: true,
      invoiceUrl: '/assets/sample-invoice.pdf',
      customerName: 'Valued Customer',
    };
  }

  // Any other token without valid backend verification is deemed invalid
  return { valid: false };
}
