export type ChapterTheme = 'indigo' | 'lavender' | 'white' | 'royal' | 'violet';

export interface ChapterCardItem {
  id: number;
  numeral: string;
  title: string;
  description: string;
  cardImage: string;
  imageWidth: number;
  imageHeight: number;
  theme: ChapterTheme;
}

export interface WhyDownloadBenefit {
  title: string;
  description: string;
}

export const APP_NAME = 'Kalyani Motors Super App Pro';
export const APP_VERSION_LABEL = 'v3';

// TODO: Replace with real Apple App Store URL
export const APP_STORE_URL = '#';

// TODO: Replace with real Google Play Store URL
export const PLAY_STORE_URL = '#';

// TODO: Replace with real smart-redirect QR code image in /public/assets/
export const QR_IMAGE_SRC = '/assets/qr-placeholder.svg';

export const WEBSITE_URL = 'https://kalyanimotors.com';

export const content = {
  hero: {
    headline: APP_NAME,
    supportingLine:
      'Arena, Nexa & TrueValue in one app — book test drives, schedule car service, and manage ownership in seconds.',
    ctaLabel: 'Get App',
    startLabel: 'Start',
    startAriaLabel: 'Start: see what you get',
    pushToStartLabel: 'Push to start',
    downloadLinkLabel: 'Download app',
    staticCards: [
      'Test drive booked',
      'Service due in 12 days',
      'Invoice ready',
    ] as const,
    trustCopy: 'Free on iOS & Android  •  20+ Years of Kalyani Motors Trust',
  },
  features: {
    eyebrow: 'What you get',
    heading: 'Your car ownership, simplified',
    subheading: 'Five things you can sort from your phone in seconds.',
    chapters: [
      {
        id: 1,
        numeral: '01',
        title: 'Service you can reach across 70+ hubs',
        description: 'Back every trip with 20+ years of Maruti Suzuki support.',
        cardImage: '/assets/screens/card-1.webp',
        imageWidth: 420,
        imageHeight: 947,
        theme: 'indigo',
      },
      {
        id: 2,
        numeral: '02',
        title: 'Shortlist cars & slots in one tap',
        description: 'Save favourite models and preferred service times together.',
        cardImage: '/assets/screens/card-2.webp',
        imageWidth: 420,
        imageHeight: 947,
        theme: 'lavender',
      },
      {
        id: 3,
        numeral: '03',
        title: 'One calm home for everything you drive',
        description: 'Switch cleanly between Arena, Nexa, TrueValue & service.',
        cardImage: '/assets/screens/card-3.webp',
        imageWidth: 420,
        imageHeight: 873,
        theme: 'white',
      },
      {
        id: 4,
        numeral: '04',
        title: 'Pick your next car with zero guesswork',
        description: 'Compare mileage, features and prices head to head.',
        cardImage: '/assets/screens/card-4.webp',
        imageWidth: 420,
        imageHeight: 929,
        theme: 'royal',
      },
      {
        id: 5,
        numeral: '05',
        title: 'Browse every body type & Nexa flagship',
        description: 'Explore Hatchbacks, MUVs, Sedans and the new e-Vitara.',
        cardImage: '/assets/screens/card-5.webp',
        imageWidth: 420,
        imageHeight: 929,
        theme: 'violet',
      },
    ] as ChapterCardItem[],
  },
  whyDownload: {
    eyebrow: 'Why download',
    heading: 'Skip the calls. Keep your car sorted.',
    screenImage: '/assets/screens/with-podium-mockup2.png',
    withoutLabel: 'Without the app',
    withoutItems: [
      'Calling the dealer for updates',
      'Filling the same forms again',
      'Hunting for paper invoices',
    ] as const,
    withLabel: 'With the app',
    withItems: [
      {
        title: 'Single login across dealerships',
        description: 'One account for Arena, Nexa and TrueValue — no repeated forms.',
      },
      {
        title: 'Real-time updates, zero follow-up calls',
        description: 'Track bookings, service progress and reminders on your phone.',
      },
      {
        title: 'Digital glovebox always with you',
        description: 'Keep RC details, insurance, invoices and service history ready.',
      },
    ] as WhyDownloadBenefit[],
    howItWorksLine: 'Download → Sign in → Book or explore',
  },
  downloadBlock: {
    eyebrow: 'Get the app',
    heading: 'Your pass to the Kalyani',
    headingAccent: 'Super App',
    validLabel: 'Valid on iPhone and Android',
    ticketHeading: 'Install in under a minute',
    closer:
      'Your one app for Arena, Nexa and TrueValue — explore cars, book services, get offers, and manage your ownership with ease.',
    stepChips: ['Download', 'Sign in', 'Book'] as const,
    compatibilityLabel: 'Works on iPhone and Android',
    qrLabel: 'Scan to download',
    qrHint: 'Get the app instantly on your phone.',
    screenImage: '/assets/screens/store-phones.webp',
  },
  footer: {
    tagline: 'Arena, Nexa & TrueValue in one app. Simplifying every mile with Kalyani Motors.',
    copyright: '© 2026 Kalyani Motors Pvt. Ltd. All rights reserved.',
    dealerTag: 'Maruti Suzuki authorised dealer • Arena & Nexa',
  },
  invoicePopup: {
    verifiedChip: 'Payment verified',
    headline: 'Keep this invoice in the Super App',
    urgencyChip: 'WhatsApp link expires in 7 days',
    vaultPitch:
      'Store all receipts, payment and service history in a permanent vault, with 1-tap invoice sharing.',
    appStoreLabel: 'Download on the',
    appStoreName: 'App Store',
    playStoreLabel: 'Get it on',
    playStoreName: 'Google Play',
    alsoOnPrefix: 'Also on',
    qrLabel: 'Scan to download',
    downloadInvoiceLabel: 'Download invoice (PDF)',
    downloadInvoiceAriaLabel: 'Download invoice as PDF',
    closeLabel: 'Close',
  },
};

export const siteConfig = {
  name: APP_NAME,
  versionLabel: APP_VERSION_LABEL,
  title: `${APP_NAME} | Arena, Nexa & TrueValue in One App`,
  description: content.hero.supportingLine,
  url: WEBSITE_URL,
  APP_STORE_URL,
  PLAY_STORE_URL,
  QR_IMAGE_SRC,
  WEBSITE_URL,
  chapters: content.features.chapters,
};
