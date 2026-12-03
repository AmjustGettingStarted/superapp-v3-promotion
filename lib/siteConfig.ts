export interface CarouselItem {
  id: number;
  title: string;
  description: string;
  screenImage: string;
  badge?: string;
  isHome?: boolean;
}

export type BenefitIconKey = 'calendar' | 'key' | 'layers' | 'bell';

export interface WhyDownloadCard {
  id: string;
  icon: BenefitIconKey;
  title: string;
  description: string;
}

export interface HowItWorksStep {
  step: string;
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
    scrollPrompt: 'Scroll to see what you get',
  },
  features: {
    eyebrow: 'What You Get',
    heading: 'Your Car Ownership, Simplified',
    subheading: 'Swipe through what you can do from your phone in seconds.',
    carouselItems: [
      {
        id: 1,
        title: 'Find your next car across Arena, Nexa & TrueValue',
        description: 'Compare variants, on-road prices, and specs side by side.',
        screenImage: '/assets/screens/feature-1.png',
        badge: 'Arena & Nexa',
      },
      {
        id: 2,
        title: 'Book a test drive or reserve in seconds',
        description: 'Pick a model, choose your showroom or doorstep slot, and confirm.',
        screenImage: '/assets/screens/feature-2.png',
        badge: 'Fast Booking',
      },
      {
        id: 3,
        title: 'Buy or sell pre-owned cars with TrueValue',
        description: 'Request instant inspections, fair quotes, and verified listings.',
        screenImage: '/assets/screens/feature-3.png',
        badge: 'TrueValue',
      },
      {
        id: 0, // Center Hero Phone (Home screen)
        title: 'Manage everything for your car from one place',
        description: 'Bookings, service history, documents, and offers in one dashboard.',
        screenImage: '/assets/screens/home.png',
        badge: 'All-In-One',
        isHome: true,
      },
      {
        id: 4,
        title: 'Book doorstep service and genuine accessories',
        description: 'Schedule periodic maintenance with pickup, drop, and live updates.',
        screenImage: '/assets/screens/feature-4.png',
        badge: 'Service',
      },
      {
        id: 5,
        title: 'Renew motor insurance without the paperwork',
        description: 'Compare quotes and renew your policy right from your phone.',
        screenImage: '/assets/screens/feature-5.png',
        badge: 'Insurance',
      },
      {
        id: 6,
        title: 'Unlock seasonal deals and exchange bonuses',
        description: 'Get notified about exclusive Kalyani Motors owner benefits.',
        screenImage: '/assets/screens/feature-6.png',
        badge: 'Offers',
      },
    ] as CarouselItem[],
  },
  whyDownload: {
    eyebrow: 'Why Download',
    headingPrefix: 'The Kalyani Motors app for a simpler',
    headingAccent: 'car ownership.',
    subheading:
      'Book services, track your car, manage documents, and stay updated — all in one app.',
    cards: [
      {
        id: 'book-track-services',
        icon: 'calendar',
        title: 'Book & track services',
        description: 'Schedule a service, request a pickup, and track it in real time.',
      },
      {
        id: 'owner-benefits',
        icon: 'key',
        title: 'Owner benefits',
        description: 'Get exclusive service offers, festival deals, and genuine accessories.',
      },
      {
        id: 'documents-ready',
        icon: 'layers',
        title: 'Documents, always ready',
        description: 'Access your service records, invoices, and ownership documents anytime.',
      },
      {
        id: 'stay-in-loop',
        icon: 'bell',
        title: 'Stay in the loop',
        description: 'Get service reminders, new launches, and offers from Maruti Suzuki.',
      },
    ] as WhyDownloadCard[],
    howItWorksLabel: 'How it works',
    steps: [
      {
        step: '1',
        title: 'Download',
        description: 'Get the free app from the App Store or Google Play.',
      },
      {
        step: '2',
        title: 'Sign in',
        description: 'Verify with your mobile number in seconds.',
      },
      {
        step: '3',
        title: 'Book / Explore',
        description: 'Schedule a test drive, service, or check offers.',
      },
    ] as HowItWorksStep[],
  },
  downloadBlock: {
    heading: 'Download the Kalyani Motors Super App',
    closer:
      'Your one app for Arena, Nexa and True Value — explore cars, book services, get offers, and manage your ownership with ease.',
    compatibilityLabel: 'Works on iPhone & Android',
    qrLabel: 'Scan to download',
    qrHint: 'Get the app instantly on your phone.',
  },
  footer: {
    tagline: 'Arena, Nexa & TrueValue in one app. Simplifying every mile with Kalyani Motors.',
    copyright: '© 2026 Kalyani Motors Pvt. Ltd. All rights reserved.',
    dealerTag: 'Maruti Suzuki authorised dealer • Arena & Nexa',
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
