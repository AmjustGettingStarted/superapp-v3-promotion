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
    trustCopy: 'Free on iOS & Android  •  20+ Years of Kalyani Motors Trust',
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
    eyebrow: 'Why download',
    heading: 'One calm home for everything you drive.',
    screenImage: '/assets/screens/feature-3.png',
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
    screenImage: '/assets/screens/feature-6.png',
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
