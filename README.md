# Kalyani Motors App v3 — Promo Landing Page

A production-quality, mobile-first promo landing page for the **Kalyani Motors App (version 3)** built with Next.js (App Router), TypeScript, Tailwind CSS, Lenis, and Motion. Designed specifically for traffic arriving via post-payment WhatsApp messages, scaling seamlessly from smartphones (360px–390px) up to tablet and desktop viewports.

---

## Key Highlights & Motion Architecture

1. **Sticky Scroll-Scrubbed Transition**:
   - Pinned 250svh section (`100svh` sticky viewport + `150svh` scrub distance).
   - Driven continuously by `useScroll` + `useTransform` without layout thrashing.
   - At scroll progress 0: Full-bleed automotive hero background, bold display typography, 2-line description, and primary CTA ("Download the app"). The continuous phone mockup is anchored bottom-center, partially cropped by the viewport edge.
   - On scroll: A clean rounded white sheet rises to cover the stage (100% width, 100svh height). The hero copy fades out, while the features heading (*"Unlock Your Dream Ride"*) fades in.
   - **FLIP Dynamic Slot Measurement**: The center phone is measured using `getBoundingClientRect()` via `ResizeObserver`. The phone animates smoothly from `(deltaX, deltaY, deltaScale)` to `(0, 0, 1)`, landing precisely into the center slot of the features carousel without magic constants or overshoot.
   - **Zero Dead Scroll**: Right as the transition completes and unpins, the footer follows immediately with zero gap or blank space.

2. **Horizontal 7-Mockup Carousel**:
   - Replaces old text cards with 7 uniform iPhone mockups (`clamp(280px, 50svh, 520px)` height, fixed 9/19.5 aspect ratio).
   - **Center Phone (Index 3)**: The continuous hero element showing the app home screen.
   - **Side Phones (Indices 0–2 & 4–6)**: Staggered slide-in from left and right showing real feature screens.
   - **Active vs Inactive**: Center active item is full size (`scale: 1.0`, `opacity: 1.0`, elevated shadow); side items are scaled down (`scale: 0.82`, `opacity: 0.55`) with depth.
   - **Full Interaction Suite**:
     - Mouse drag and touch swipe with momentum and snap.
     - Keyboard arrow keys (`←` / `→`) to change slides.
     - Horizontal trackpad / wheel swipe (`deltaX`) without intercepting vertical page scroll or Lenis.
     - Left and Right desktop arrow buttons (hidden on mobile).
     - 7 dot indicators with active pill expansion.
     - Clicking any side phone immediately centers it.
     - Active item title and 1-line description cross-fade smoothly (`AnimatePresence`).

3. **Smart Header Transition**:
   - Completely hidden during the hero section.
   - Automatically slides down and fades in at `scrollYProgress ≥ 0.60` (when the white sheet covers the screen) and stays visible for the rest of the page. Reverses when scrolling back up.
   - Light translucent backdrop (`bg-white/85 backdrop-blur-xl border-slate-200/80`), official high-contrast logos, and purple "Get App" pill.

4. **Invoice Verification & Accessible Download Modal**:
   - Dynamic routing: `/[token]`.
   - Server-side token verification prevents exposing invoice URLs for invalid requests.
   - Unverified / invalid tokens silently show the normal landing page (no 404, no error, no popup).
   - Verified tokens (`demo-*` in dev) open an accessible modal dialog on load with backdrop blur.
   - Prominent close button: an X icon inside a pill with an **always-visible** text label ("Close & Download Invoice" / "Close · Download").
   - Clicking close or pressing <kbd>Esc</kbd> performs two actions simultaneously: closes the modal and triggers the invoice PDF download.
   - Focus trap, `aria-modal="true"`, body scroll locking, and Lenis pause/resume integration.
   - Fallback link in the footer: "Download invoice again (PDF)".

---

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack, Partial Prerendering)
- **Language**: TypeScript 5
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animation**: `motion` (`motion/react`)
- **Smooth Scroll**: `lenis`
- **Icons**: `lucide-react`

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
npm run start
```

---

## Testing Scenarios

| URL | Expected Behavior |
| :--- | :--- |
| `http://localhost:3000/` | Normal landing page. No popup modal. |
| `http://localhost:3000/demo-abc123` | **Verified token**. Displays the promo landing page with the **Invoice Popup modal** open on load. Lenis is paused. Clicking "Close & Download Invoice" or pressing <kbd>Esc</kbd> closes the modal and downloads `Kalyani_Motors_Invoice.pdf`. |
| `http://localhost:3000/invalid-token-xyz` | **Unverified token**. Shows the normal landing page with **no popup, no error, and no 404 page**. |

---

## Asset Directory & Drop Locations

Assets are located in `/public/assets/`:

```
public/assets/
├── hero-bg.jpg                  <-- Hero background image (automotive studio scene)
├── hero-bg.png                  <-- PNG format of the hero background
├── sample-invoice.pdf           <-- Sample invoice PDF for test downloads
├── app-store-badge.svg          <-- Apple App Store download badge
├── play-store-badge.svg         <-- Google Play Store download badge
├── logos/
│   ├── kalyani-motors.png       <-- Official Kalyani Motors logo (high-contrast for light header)
│   ├── kalyani-motors-white.png <-- White variant for dark backgrounds
│   ├── maruti-suzuki.png        <-- Official Maruti Suzuki logo (dark slate for light header)
│   └── maruti-suzuki-white.png  <-- White variant for dark backgrounds
└── screens/
    ├── home.png                 <-- Center hero phone screen (App Home Dashboard)
    ├── feature-1.png            <-- Feature 1: Explore vehicle details
    ├── feature-2.png            <-- Feature 2: Book a new car (Arena & Nexa)
    ├── feature-3.png            <-- Feature 3: Enquire for buying or selling (TrueValue)
    ├── feature-4.png            <-- Feature 4: Service and accessories
    ├── feature-5.png            <-- Feature 5: Insurance made easy
    └── feature-6.png            <-- Feature 6: Special offers & promotions
```

To swap in new screenshots, simply place your PNG mockups with the filenames above.

---

## What is Currently Stubbed

1. **Invoice Verification Backend (`lib/verifyInvoiceToken.ts`)**:
   - Currently configured to accept any token starting with `demo-` (e.g. `demo-abc123`, `demo-customer99`) and return `/assets/sample-invoice.pdf`.
   - To connect to the real backend billing/ERP system, set `INVOICE_API_BASE_URL` in your environment (e.g., `https://api.kalyanimotors.com/invoices`). The function will automatically make a server-side GET call to `${INVOICE_API_BASE_URL}/verify/${token}`.

2. **App Store & Play Store URLs (`config/site.ts`)**:
   - `APP_STORE_URL`: Dummy App Store link (`https://apps.apple.com/app/kalyani-motors/id123456789`).
   - `PLAY_STORE_URL`: Dummy Play Store link (`https://play.google.com/store/apps/details?id=com.kalyani.motors`).
   - `WEBSITE_URL`: Official website link (`https://kalyanimotors.com`).
   - Update these in `config/site.ts` once production URLs are assigned.

---

## Mobile & Accessibility Optimization

- Built mobile-first, verified at **360px**, **390px**, **768px**, **1280px**, and **1440px**.
- `100svh` used throughout to account for dynamic mobile address bars and navigation chrome.
- Zero horizontal overflow (`overflow-x: clip`).
- Supports `prefers-reduced-motion`: scroll scrubbing is replaced with smooth fades, and marquee/continuous animations are disabled.
- Full keyboard and screen reader accessibility (`role="dialog"`, `aria-modal="true"`, focus trap on modal, `role="region"` with `aria-roledescription="carousel"` on features carousel).
