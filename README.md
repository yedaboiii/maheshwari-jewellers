# MAHESHWARI — Full-Stack Luxury Indian Fine Jewellery Storefront (Web + Android APK)

A complete editorial luxury jewellery platform matching the `#3B0A14` (deep maroon), `#C89D54` (antique gold), and `#FAF6F0` (warm ivory) aesthetic across Desktop Web, Mobile Web, and Capacitor 7 Android APK.

## Key Features
- **Exact 8-Section Editorial Home**:
  1. Velvet-and-gold curtain reveal opening hero transitioning into the showroom hero (`Crafted for Generations`)
  2. Arched occasion grid (`Six Moods. Timeless Heirloom` — Bridal, Temple, Daily Wear, Festive, Gifting, Solitaires)
  3. Interactive `Try the Look` portrait styling section with 1-tap Add to Bag & Complete Look
  4. Horizontal scroll/snap craft tiles (`Pick a Craft` — Temple Gold, Kundan, Polki, Jadau, Solitaires, Oxidized Silver)
  5. Product rail & PDP (`Every Piece, Hallmarked`) with purity/tone/size swatches, live weight-based price breakdown (`Gold Rate × Net Wt + Stones + Making + 3% GST`), and BIS HUID badges
  6. Shoppable lookbook grid (`Worn in Light`) with pulsing antique-gold hotspot pins
  7. Vertical video stories carousel (`Gold, in Motion`) with tap-to-play/mute previews and direct product links
  8. Bridal edit & `Three Metals, One Design` interactive swatch selector + slide-over Bag Drawer, Wishlist, Video-Call Appointment modal, Gold-Scheme 11+1 module, and Order Tracking
- **Backend API (`server/`)**: Node 22 + Express 5 + built-in `node:sqlite` (WAL mode) with server-side authoritative price recomputation, Phone OTP + Email JWT auth, Address Book, Wishlist, Suvarna Sankalp 11+1 Gold Schemes, Razorpay/UPI + COD/Showroom Reservation flow, HMAC-SHA256 webhook verification (`/api/webhooks/razorpay`).
- **Admin Dashboard (`/admin`)**: Role-gated KPIs, Live Metal Rate editor, Making-Charge Rules (`%` or `₹/g`), SKU CRUD, Promo Banners CMS, Reel Videos CMS, Orders workflow, Inquiries, and Webhook audit logs.
- **Android APK (`android/`)**: Capacitor 7 shell with custom icon, maroon splash screen, deep links (`maheshwari://`), camera/storage permissions, build script (`scripts/build-apk.sh`), and release signing template (`android/app/key.properties.example`).

## Quick Start
```bash
npm install
npm run seed
npm run dev:all    # Web on http://localhost:5173 + API on http://localhost:4000
```
Production single-server mode:
```bash
npm run build
npm start          # Serves SPA + API on http://localhost:4000
```

## Demo Credentials & Seeded Data
- **Admin Login**: `admin@maheshwarijewels.in` (password set in `.env` as `ADMIN_PASSWORD`)
- **Customer Phone OTP**: `+919820055432` (OTP printed in dev response banner)
- **Sample Order Tracking ID**: `KVR-2026-1042`
- **Payments**: Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in `.env` for live Razorpay; when omitted, checkout uses the built-in Sandbox Test Mode simulator with webhook event logging.

## Android APK
See [ANDROID_BUILD.md](./ANDROID_BUILD.md) for debug APK builds, release keystore generation, and deep-link testing.
