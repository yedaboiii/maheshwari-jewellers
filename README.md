# KAVERI — Digital Luxury Jewellery Showroom (Web + Android APK)

A heritage editorial **Showroom Showcase** (`#3B0A14` deep maroon, `#C89D54` antique gold, `#FAF6F0` warm ivory) designed for customers to browse fine Indian jewellery, shortlist pieces into a **Wishlist**, and directly **Ask Availability on WhatsApp or Call the Showroom** — with **no online purchase/checkout flow**.

## Showroom Features
- **8-Section Editorial Home**:
  1. Velvet-and-gold curtain reveal opening hero transitioning into `"Crafted for Generations"` with direct WhatsApp & Call buttons
  2. Arched occasion grid (`"Six Moods. Timeless Heirloom"`)
  3. Interactive `"Try the Look"` styling suites with Save Look to Wishlist & Ask on WhatsApp
  4. Vertical craft tiles (`"Pick a Craft"` — Temple Gold, Kundan, Polki, Jadau, Solitaires, Oxidized Silver)
  5. Product rail & PDP (`"Every Piece, Hallmarked"`) with Purity/Metal Tone/Size swatches, live weight-based price estimate (`Gold Rate × Net Wt + Stones + Making + 3% GST`), BIS HUID badge, availability status (`In Showroom` / `Limited` / `Made to Order`), **Save to Wishlist**, **Ask Availability on WhatsApp**, and **Call Showroom**
  6. Shoppable lookbook (`"Worn in Light"`) with pulsing gold pins → Wishlist / WhatsApp
  7. Vertical video stories carousel (`"Gold, in Motion"`)
  8. `"Three Metals, One Design"` swatch study + Visit Showroom banner + floating WhatsApp concierge button
- **Wishlist Drawer**: Shortlist pieces with chosen purity/tone/size and send **either a single item or the entire shortlist** to the showroom via WhatsApp with one tap, or call directly.
- **Admin Dashboard (`/admin`)**:
  - **WhatsApp & Call Settings** — update showroom WhatsApp number, call number, hours, address, and default greeting live across web & APK
  - **Live Metal Rates & Making-Charge Rules** (`%` or `₹/g`)
  - **SKU CRUD & Availability Stock** (set `0` for `Made to Order`)
  - **Banners CMS & Reels CMS**
  - **Availability Inquiries Log** (tracks WhatsApp availability checks, call taps, and video/showroom booking requests)
- **Android APK (`android/`)**: Capacitor 7 shell with Android 11+ `<queries>` intents for WhatsApp & phone dialer, camera/media permissions, custom maroon/gold icon & splash, deep links (`kaveri://`), and release signing template.

## Quick Start in VS Code
```bash
cp .env.example .env      # Set JWT_SECRET and ADMIN_PASSWORD (wrap passwords with '#' in quotes)
npm install
npm run seed
npm run dev:all           # Web: http://localhost:5173 | API: http://localhost:4000
```
Production single-server mode:
```bash
npm run build
npm start
```

## Demo Accounts
- **Admin Console (`/admin`)**: `admin@kaverijewels.in` (password from `ADMIN_PASSWORD` in `.env`)
- **Customer Phone OTP (`/account`)**: `+919820055432` (dev OTP displayed in banner)

## Android APK
See [ANDROID_BUILD.md](./ANDROID_BUILD.md) for debug APK compilation, release keystore signing, and deep-link tests.
