export interface CarouselItem {
  id: number;
  title: string;
  description: string;
  screenImage: string;
  badge?: string;
  isHome?: boolean;
}

export const siteConfig = {
  name: "Kalyani Motors App v3",
  title: "Kalyani Motors App | Unlock Your Dream Ride",
  description: "Experience effortless car ownership with the all-new Kalyani Motors App. Explore Arena & Nexa vehicles, book certified services, get instant insurance quotes, and access TrueValue deals directly from your phone.",
  url: "https://kalyanimotors.com",
  APP_STORE_URL: "https://apps.apple.com/app/kalyani-motors/id123456789",
  PLAY_STORE_URL: "https://play.google.com/store/apps/details?id=com.kalyani.motors",
  WEBSITE_URL: "https://kalyanimotors.com",
  SUPPORT_PHONE: "+91 99000 00000",
  SUPPORT_EMAIL: "support@kalyanimotors.com",
  
  // 7 Carousel items: 3 left features, Center Hero Phone (Home), 3 right features
  carouselItems: [
    {
      id: 1,
      title: "Explore vehicle details",
      description: "Comprehensive range of vehicles, variants, and detailed specifications.",
      screenImage: "/assets/screens/feature-1.png",
      badge: "Arena & Nexa",
    },
    {
      id: 2,
      title: "Book a new car",
      description: "Reserve your desired vehicle from Arena and Nexa directly through the app.",
      screenImage: "/assets/screens/feature-2.png",
      badge: "Fast Booking",
    },
    {
      id: 3,
      title: "Enquire for buying or selling",
      description: "Easily raise inquiries regarding certified car purchase or sale via TrueValue.",
      screenImage: "/assets/screens/feature-3.png",
      badge: "TrueValue",
    },
    {
      id: 0, // Hero center item
      title: "Kalyani Motors App Home",
      description: "Your all-in-one automotive dashboard designed to simplify car ownership.",
      screenImage: "/assets/screens/home.png",
      badge: "All-In-One",
      isHome: true,
    },
    {
      id: 4,
      title: "Service and accessories",
      description: "Conveniently book maintenance services and Maruti genuine accessories online.",
      screenImage: "/assets/screens/feature-4.png",
      badge: "Doorstep Pickup",
    },
    {
      id: 5,
      title: "Insurance made easy",
      description: "Compare plans, renew policies, and get instant quotes all in one place.",
      screenImage: "/assets/screens/feature-5.png",
      badge: "Instant Renewal",
    },
    {
      id: 6,
      title: "Special offers",
      description: "Stay updated with exclusive seasonal promotions, exchange bonuses and value packages.",
      screenImage: "/assets/screens/feature-6.png",
      badge: "Best Value",
    },
  ] as CarouselItem[],
};
