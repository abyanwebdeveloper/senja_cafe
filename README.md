# Senja Cafe by Tya's Kitchen

Promotional landing page for **Senja Cafe by Tya's Kitchen** — an Indonesian coffee shop born from the afternoon light. Built as a static single page with React + Vite, themed around sunset (warm cream, amber, orange, and dark espresso), with coffee as the main focus.

> **Data status:** the soft opening date, address, email, Instagram account, `senjacafe.id` domain, menu, and prices in this project are **placeholder data**. Replace them with official information before publishing.

## Features

- **Cinematic hero** — arched photo of two latte cups, layered sunset sun, rotating seal, signature card, and soft opening date info.
- **Story, Signature, Space & Atmosphere** — editorial sections with a bento layout, moving marquee, and scroll _reveal_ animations.
- **Full menu (modal)** — 3 featured signatures + 4 categories inside a modal: Signature, Coffee, Non-Coffee, Bites tabs (20 items total). Supports keyboard navigation (arrows, `Tab`/`Shift+Tab` trapped inside the dialog, `Esc`), clicking the backdrop to close, and focus returning to the trigger button. Every item can be added straight to the cart.
- **Cart & in-store pickup ordering** — add items from signature cards or the menu modal, then open the cart drawer from the **Cart** button in the navbar (with an item-count badge). Inside: change quantity (1–20 servings per item), remove items, automatic subtotal, a form for Name, WhatsApp, pickup plan (Opening day / After opening), and optional notes. After submitting, a numbered order receipt (`SK-0001`, sequential) appears to show at pickup. The cart and order history persist across page reloads.
- **Live countdown** — to Sunday, January 17, 2027 at 4:00 PM WIB. Once the time passes, the countdown stops at zero and shows a message that the doors are open.
- **Opening waitlist form** — name & email validation with English error messages, success state as a numbered "invitation ticket", case-insensitive duplicate email detection, and data stored in `localStorage` (`senja-kopi-waitlist`) so it survives reloads.
- **Visit** — address, opening hours, golden hour, Google Maps link, and a local illustrative SVG map of the Kebayoran Baru area (location pin, street labels, "Get directions" button to Google Maps). No iframe/API key, so no third-party requests, no API keys, and the map still shows offline or with a tracker blocker active.
- **Footer** — navigation links, contact, large _wordmark_, and back-to-top link.
- **SEO & social** — optimized title & description, canonical URL, Open Graph + Twitter Card with `og-image.jpg` share image (1200×630), JSON-LD structured data (`CafeOrCoffeeShop` + soft opening event), `robots.txt`, `sitemap.xml`, and `site.webmanifest` (installable as a home-screen app).
- **Responsive** — tested from 320 px to 1920 px wide. Navigation becomes a full-screen menu at ≤ 960 px; the menu modal becomes a scrollable vertical stack at ≤ 760 px; the cart appears as a side panel on desktop and full-screen on mobile.
- **Accessibility & comfort** — "Skip to content" link straight to `<main>`, ARIA attributes on navigation/tabs/dialogs/forms, visible focus, focus trap on the mobile menu, modal, and cart (with focus returning to the trigger), cart change announcements for screen readers, `prefers-reduced-motion` support, locally hosted fonts, and image _lazy loading_.

## Tech stack

| Part       | Choice                                                                  |
| ---------- | ----------------------------------------------------------------------- |
| Framework  | React 19 + Vite 8                                                       |
| Icons      | `lucide-react`                                                          |
| Fonts      | Instrument Serif (display) & Plus Jakarta Sans Variable (body), local via `@fontsource` |
| Styling    | Custom CSS with variables in `:root` (no CSS framework)                 |
| State      | React Context (`CartProvider` / `useCart`) + `localStorage`             |
| Images     | Unsplash photos downloaded & compressed to WebP in `src/assets/`        |
| Testing    | `playwright-core` + Google Chrome (optional scripts in `scripts/`)      |

## Running the project

Prerequisites: Node.js 20+ and npm.

```bash
npm install       # install dependencies
npm run dev       # development server (default http://localhost:5173)
npm run build     # production build into dist/
npm run preview   # preview the build output
```

`vite.config.js` enables `server.host: true`, so the development server can also be accessed from other devices on the local network.

### Deploy

The output of `npm run build` is a static site in `dist/` that can be uploaded to any static hosting service (Netlify, Vercel, Cloudflare Pages, GitHub Pages, etc.). If hosted in a subdirectory (e.g. `username.github.io/senja-cafe/`), set the `base` option in `vite.config.js`.

Before release, replace the placeholder domain `https://senjacafe.id` in `index.html` (canonical, Open Graph, JSON-LD), `public/robots.txt`, and `public/sitemap.xml` with the production domain, then update the `SITE` links in `src/data/site.js`.

## Project structure

```text
senja-kopi/
├─ index.html                  # metadata, Open Graph/Twitter, JSON-LD, favicon, manifest
├─ public/
│  ├─ favicon.png              # browser tab icon (Senja Cafe logo)
│  ├─ apple-touch-icon.png     # home-screen shortcut icon for Apple devices
│  ├─ icon-192.png, icon-512.png, icon-maskable-512.png  # PWA icons (site.webmanifest)
│  ├─ og-image.jpg             # social share image 1200×630
│  ├─ site.webmanifest         # name, theme color, and icons when installed as an app
│  ├─ robots.txt               # crawler permission + sitemap location
│  └─ sitemap.xml              # sitemap for search engines
├─ scripts/
│  ├─ shoot.mjs                # per-section screenshots (desktop/tablet/mobile)
│  └─ interact.mjs             # interaction, accessibility, responsive, cart checks
└─ src/
   ├─ main.jsx                 # entry point + font & CSS imports
   ├─ App.jsx                  # section layout + CartProvider + CartDrawer
   ├─ assets/
   │  ├─ brand/                # Senja Cafe by Tya's Kitchen logo (icon, title, tagline transparent PNGs)
   │  └─ *.webp                # 9 photos (hero, interior, roaster, menu, sunset)
   ├─ components/
   │  ├─ Navbar.jsx            # sticky navbar, active link, cart button, mobile menu
   │  ├─ Hero.jsx              # hero + signature card + seal
   │  ├─ Marquee.jsx           # moving text ribbon
   │  ├─ Story.jsx             # story & stats
   │  ├─ MenuSection.jsx       # 3 signature cards + add buttons + modal trigger
   │  ├─ MenuModal.jsx         # full menu modal (tabs, focus trap, add items)
   │  ├─ AddToCartButton.jsx   # reusable add button (cards & modal)
   │  ├─ CartDrawer.jsx        # cart drawer, checkout, order receipt
   │  ├─ Experience.jsx        # space & atmosphere bento
   │  ├─ Opening.jsx           # countdown + waitlist form + success ticket
   │  ├─ Visit.jsx             # address, opening hours, contact
   │  ├─ VisitMap.jsx          # illustrative SVG map + marker + directions button
   │  ├─ Footer.jsx            # footer & wordmark
   │  ├─ Reveal.jsx            # scroll reveal animation wrapper
   │  ├─ Brand.jsx             # Senja Cafe by Tya's Kitchen logo (navbar & footer)
   │  ├─ Icons.jsx             # custom SVG icons
   ├─ context/
   │  └─ CartContext.jsx       # cart state, persistence, order creation
   ├─ data/
   │  ├─ site.js               # nav links, opening date, contact, address, pickup options
   │  └─ menu.js               # signature & modal menu category data (with ids & prices)
   ├─ hooks/useCountdown.js    # countdown logic
   ├─ utils/currency.js        # formatDollar() → "$38"
   └─ styles/
      ├─ base.css              # color/font tokens, reset, buttons, navbar, hero, marquee
      ├─ sections.css          # story, signature, menu modal
      ├─ closing.css           # space, opening, waitlist form
      ├─ visit-footer.css      # visit, map, footer
      ├─ responsive.css        # tablet & medium breakpoints
      ├─ responsive-mobile.css # mobile & prefers-reduced-motion breakpoints
      └─ cart.css              # cart, add buttons, checkout, receipt
```

## Customization

| Want to change…                | File                                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------------------- |
| Soft opening date & time       | `OPENING_DATE`, `OPENING_DATE_LABEL`, `OPENING_TIME_LABEL`, `OPENING_TICKET_DATE` in `src/data/site.js` (the countdown uses timezone `+07:00`) |
| Pickup plan options            | `PICKUP_OPTIONS` in `src/data/site.js` (`title` for the option, `detail` for the description, `receipt` for the receipt line) |
| Address, email, Instagram, map link | the `SITE` object in `src/data/site.js` (`address` for the single-line text, `addressLines` for the footer) |
| Opening hours & footer summary | `HOURS` and `HOURS_SUMMARY` in `src/data/site.js`                                          |
| Menu, prices, descriptions     | `src/data/menu.js` (`signatures` for cards, `menuCategories` for the modal)                |
| Items that can go in the cart  | every item must have a unique `id` and `price` (in whole US dollars); `AddToCartButton` converts the price to a dollar amount via `priceToDollars()` |
| Quantity limit per item        | `MAX_QTY` in `src/context/CartContext.jsx` (default 20)                                     |
| Order code prefix              | `SK-` in `placeOrder()` in `src/context/CartContext.jsx`                                   |
| Logo & icons                   | `src/components/Brand.jsx` (size & layout), `src/assets/brand/` (logo files), `public/favicon.png`, `public/apple-touch-icon.png`, `public/icon-*.png` |
| Brand name & contact           | the `SITE` object in `src/data/site.js` (`name`, `fullName`, `instagram`, `email`, `address`, `mapsUrl`) |
| SEO, Open Graph, JSON-LD       | `index.html` (title, description, `https://senjacafe.id`, opening hours in JSON-LD); the time text in JSON-LD must be kept in sync manually with `HOURS` if it changes |
| Social share image             | `public/og-image.jpg` (1200×630) — take a 1200×630 hero screenshot then compress to JPEG |
| Color palette & fonts          | the `:root` variables at the top of `src/styles/base.css`                                  |
| Photos                         | replace files in `src/assets/` (same names) or adjust imports in components                |
| Illustrative map               | `src/components/VisitMap.jsx` (SVG: city blocks, roads, labels, marker); directions link uses `SITE.mapsUrl` in `src/data/site.js` |
| Section text                   | directly in the relevant component (`Hero.jsx`, `Story.jsx`, `Experience.jsx`, `Opening.jsx`, etc.) |

Small notes:

- The signature cards in the "Signature" section and the menu modal use two separate data sources (`signatures` vs `menuCategories[0]`). If you add a signature item, update both so they stay consistent — including its `id` and `price`.
- The "Open in Google Maps" and "Get directions" buttons use `SITE.mapsUrl`. To mark the real location, replace it with actual coordinates or place names. The map on the site is an illustration, not a scale map.
- The logo, favicon, PWA icons, and `og-image.jpg` are made from the official "SENJA CAFE — By Tya's Kitchen" logo; brand text across the site (title, meta, copy, footer) uses the name "Senja Cafe" / "Senja Cafe by Tya's Kitchen". The `localStorage` keys (`senja-kopi-*`) and order code prefix (`SK-`) are intentionally kept so existing data remains readable.

## Notes on the cart & ordering

The cart and ordering features are also a **front-end demo without a backend**:

- Cart contents are stored in `localStorage` under the key `senja-kopi-cart` (an array of `{ id, name, price, qty }`), so they survive reloads. Corrupt or manually edited data is cleaned and merged by `id`.
- Successfully placed orders are stored in `localStorage` under the key `senja-kopi-orders` (order code, name, WhatsApp, pickup plan, notes, item details, count, total, and creation time).
- Order codes are counted from the number of orders already stored in that browser (`SK-0001`, `SK-0002`, …), not from a shared database.
- After an order is placed, the cart is emptied and the receipt is shown. No online payment, email, or WhatsApp message is actually sent; payment is made at pickup in store.
- The "Opening day" pickup plan refers to the soft opening (January 17, 2027, 4:00 PM WIB) and "After opening" starts January 18, 2027. Adjust `PICKUP_OPTIONS` if the schedule changes.
- For real use, connect `placeOrder()` in `CartDrawer.jsx`/`CartContext.jsx` to an API/DB, send notifications to the customer and the shop, and move validation to the server side.
- To test again from scratch, remove the `senja-kopi-cart` and `senja-kopi-orders` keys in Application → Local Storage.

## Notes on the waitlist form

The waitlist form is also a **front-end demo without a backend**:

- Registrant data (name, email, queue number, registration time) is only stored in the user's browser `localStorage` under the key `senja-kopi-waitlist`.
- No email/notification is actually sent, and the queue number is counted from the number of entries in that browser (starting from `001`), not from a shared database.
- For real use, connect `handleSubmit` in `src/components/Opening.jsx` to an API/DB (e.g. Supabase, Firebase, Formspree, or your own endpoint) and move validation to the server side.
- To test again from scratch, remove the `senja-kopi-waitlist` key in Application → Local Storage, or click "Register with another email" on the success card.

## Verification scripts (optional)

The `scripts/` folder contains visual and interaction testing helpers using `playwright-core` with Google Chrome installed on the machine. Chrome is **not** downloaded automatically.

```bash
# with the dev server running at http://127.0.0.1:5173
node scripts/shoot.mjs 1440 900 desktop        # hero + each section screenshots (desktop)
node scripts/shoot.mjs 390 844 mobile          # mobile screenshots
node scripts/shoot.mjs 768 1024 tablet         # tablet screenshots

node scripts/interact.mjs http://127.0.0.1:5173 desktop
node scripts/interact.mjs http://127.0.0.1:5173 mobile
node scripts/interact.mjs http://127.0.0.1:5173 cart       # cart & ordering (desktop)
node scripts/interact.mjs http://127.0.0.1:5173 cartmobile # cart on mobile (390×844 & 320×640)
node scripts/interact.mjs http://127.0.0.1:5173 sweep      # 20 screen widths: overflow & navbar collisions
node scripts/interact.mjs http://127.0.0.1:5173 motion     # prefers-reduced-motion
```

- Run each `interact.mjs` block in a separate process (as above) for stability on machines with limited memory.
- Currently **150 checks** in total: 43 desktop, 22 mobile, 49 cart, 13 cartmobile, 21 sweep, and 2 motion.
- Screenshots and JSON reports are saved to the OS temp folder: `<tmp>/senja-shots` (can be changed via the `SHOT_DIR` environment variable).
- The Chrome location can be set via `CHROME_PATH` if it is not at `C:/Program Files/Google/Chrome/Application/chrome.exe`.
- Use `http://127.0.0.1:5173` (not `localhost`) to avoid clashing with other servers that may be running on IPv6 `::1`.

Scope of `interact.mjs`: navigation links & active section marker, reveal animation, menu modal (ARIA roles, tabs, keyboard arrows, focus trap, `Esc`, backdrop click, focus & scroll restoration, long category scrolling), live-ticking countdown, waitlist form validation & success state, duplicate email detection, mobile menu, modal on mobile, cart (add from cards & modal, navbar badge, item merging, quantity changes & limits, remove, subtotal, persistence after reload, focus trap/`Esc`/focus restoration, checkout validation & focus on the problematic field, receipt & sequential order codes, name text safety, cart emptying, `localStorage`), mobile cart layout without overflow, horizontal overflow at 20 screen widths (320–1920 px), and reduced-motion mode.

## Accessibility & performance

- Every image has descriptive `alt` text (decorative images use `alt=""`), `width`/`height` dimensions are provided to reduce layout shift, and below-the-fold images use `loading="lazy"`.
- Menu modal: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, tabs with `role="tab"`/`aria-selected`/`aria-controls`, `role="tabpanel"` panels, and price `aria-label`s in US dollars.
- Cart: the drawer uses `role="dialog"`, `aria-modal="true"`, `aria-labelledby="cart-title"`, a focus trap, `Esc`, backdrop click, initial focus on the close button, and focus returning to the trigger. Quantity/remove buttons have `aria-label`s, `aria-disabled` at quantity limits, and important changes are announced through a _live region_ (`role="status"`, `aria-live="polite"`).
- The countdown uses `role="timer"` with an updated `aria-label`; the visual numbers are `aria-hidden` so screen readers do not read out every second.
- Forms: explicit `<label>`s, `aria-invalid`, `aria-describedby` pointing at error messages, and automatic focus on the first problematic field.
- `prefers-reduced-motion: reduce` disables animations, transitions, the marquee, and reveal effects.
- Fonts are served from the project's own bundle (no requests to Google Fonts); Instrument Serif only loads the Latin subset, and all images, icons, map, and fonts load from the site's own domain — **no third-party requests at runtime**.
- The mobile menu moves focus to the first link when opened, traps `Tab`/`Shift+Tab` between the menu button and the links inside, closes with `Esc`, then returns focus to the menu button.
- Complete metadata: `lang="en"`, `theme-color`, canonical, Open Graph/Twitter, JSON-LD, `noscript`, `robots.txt`, `sitemap.xml`, and PWA manifest.

## Credits

- Photos: [Unsplash](https://unsplash.com) (downloaded and converted to WebP for the demo).
- Fonts: [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) & [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) via Fontsource (SIL Open Font License).
- Icons: [Lucide](https://lucide.dev) (ISC License).
