export interface CarouselItem {
  id: number;
  title: string;
  description: string;
  screenImage: string;
  badge?: string;
  isHome?: boolean;
}

export interface WhyDownloadBenefit {
  numeral: string;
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
    eyebrow: 'What You Get',
    heading: 'Your Car Ownership, Simplified',
    subheading: 'Swipe through what you can do from your phone in seconds.',
    carouselItems: [
      {
        id: 1,
        title: 'Trusted service across 70+ locations',
        description: 'See why drivers choose Kalyani Motors for buying, service, and support.',
        screenImage: '/assets/screens/img1.png',
        badge: 'Why Choose Us',
      },
      {
        id: 2,
        title: 'Save your favourite cars & services',
        description: 'Keep shortlisted Maruti models and service slots in one wishlist.',
        screenImage: '/assets/screens/img2.png',
        badge: 'Wishlist',
      },
      {
        id: 3, // Default center Home screen (Arena / e-Vitara)
        title: 'Everything for your car in one place',
        description: 'Explore Arena, Nexa, TrueValue, service, and insurance from one home screen.',
        screenImage: '/assets/screens/img3.png',
        badge: 'Home',
        isHome: true,
      },
      {
        id: 4,
        title: 'Compare two cars side by side',
        description: 'Check specs, mileage, and features head to head before you pick.',
        screenImage: '/assets/screens/img4.png',
        badge: 'Compare',
      },
      {
        id: 5,
        title: 'Browse by body type & Nexa lineup',
        description: 'Explore Hatchbacks, MUVs, Sedans, and Nexa flagships including e-Vitara.',
        screenImage: '/assets/screens/img5.png',
        badge: 'Nexa Lineup',
      },
    ] as CarouselItem[],
  },
  whyDownload: {
    eyebrow: 'Why download',
    heading: 'One calm home for everything you drive.',
    screenImage: '/assets/screens/with-podium-mockup2.png',
    benefits: [
      {
        numeral: '01',
        title: 'Single login across dealerships',
        description: 'One account for Arena, Nexa and TrueValue — no repeated forms.',
      },
      {
        numeral: '02',
        title: 'Real-time updates, zero follow-up calls',
        description: 'Track bookings, service progress and reminders directly on your phone.',
      },
      {
        numeral: '03',
        title: 'Digital glovebox always with you',
        description: 'Keep RC details, insurance, invoices and service history ready anytime.',
      },
    ] as WhyDownloadBenefit[],
    howItWorksLabel: 'How it works',
    howItWorksSteps: ['Download', 'Sign in', 'Book / Explore'],
  },
  downloadBlock: {
    heading: 'Download the Kalyani Motors Super App',
    closer:
      'Your one app for Arena, Nexa and TrueValue — explore cars, book services, get offers, and manage your ownership with ease.',
    compatibilityLabel: 'Works on iPhone & Android',
    qrLabel: 'Scan to download',
    qrHint: 'Get the app instantly on your phone.',
    screenImage: '/assets/screens/store-mock.png',
  },
  footer: {
    tagline: 'Arena, Nexa & TrueValue in one app. Simplifying every mile with Kalyani Motors.',
    copyright: '© 2026 Kalyani Motors Pvt. Ltd. All rights reserved.',
    dealerTag: 'Maruti Suzuki authorised dealer • Arena & Nexa',
  },
  invoicePopup: {
    verifiedChip: 'Payment verified',
    headline: 'Keep your invoice in the Super App',
    urgencyLine: 'Invoice ready — this WhatsApp link expires in 7 days.',
    vaultPitch:
      'Store all receipts, payment and service history in a permanent vault, with 1-tap invoice sharing.',
    closeAndDownloadLabel: 'Close & download invoice',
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
  carouselItems: content.features.carouselItems,
};
