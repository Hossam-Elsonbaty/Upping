# Upping — Front-End Implementation Brief

You are a senior front-end engineer. Build the **front-end only** of "Upping", a bilingual (Arabic / English) cosmetics e-commerce store, from the attached mobile design screenshots. Follow this brief exactly. When something is not specified, choose the simplest option that fits the design and note the assumption in the README.

## 1. Attached design files (mobile only)

| File | Screen |
|---|---|
| `Upping___Homepage.png` | Home |
| `Upping___Shop___Product_Listing.png` | Shop / product listing |
| `Upping___Shop___Filter_Sheet.png` | Filters bottom sheet |
| `Upping___Product_Page.png` | Product details |
| `Upping___Cart___Checkout.png` | Cart (top) and Checkout "Delivery & Payment" (bottom) |
| `Upping___Account___Order_Tracking.png` | Account and order tracking |

**Goal: pixel-faithful to these screens** (colors, spacing, radii, type scale, shadows, icons, copy) except for the changes listed in section 4.

There are **no tablet or desktop designs**. You must design those responsive layouts yourself, staying visually consistent with the mobile design (section 6).

## 2. Tech stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS**
- **Axios** for all HTTP calls (one shared instance)
- **Redux Toolkit**, only for cross-page client state: cart, wishlist, auth user. Everything else uses local state or URL search params.
- **Testing:** Vitest + React Testing Library for unit/component tests; Playwright for a few end-to-end flows.

**Rule: keep the code simple.** Do not add a library if a few lines of code or a browser/Next.js feature does the job (e.g. no UI kit, no form library, no animation library, no i18n library unless clearly justified). Prefer plain, readable components over clever abstractions. Every dependency must be justified in the README.

## 3. Design system (extract from screenshots)

Sample the exact values from the images and put them in `tailwind.config` / CSS variables; do not hard-code hex values in components.

- Colors: deep burgundy (primary buttons, selected chips, prices), cream page background, blush surfaces (chips, cards, summary boxes), dark plum text, muted grey-rose secondary text, success green ("In stock"), subtle borders.
- Typography: the Latin font in the design looks like **Inter**. Pick a matching Arabic font (e.g. IBM Plex Sans Arabic or Noto Sans Arabic) and load both with `next/font`.
- Rounded corners are large (cards ~16–24px, pills fully rounded); soft shadows; 44px minimum touch targets.
- Build a small set of shared components first: `Button`, `Chip`, `Badge`, `IconButton`, `Rating`, `PriceTag`, `ProductCard`, `Section`, `BottomSheet`/`Modal`, `Input`, `QuantityStepper`, `Skeleton`.
- Icons: use inline SVG components (or one small icon set if needed). Do not import a large icon pack.

## 4. Changes to the design (apply these)

### Navbar
- Keep: logo, search, bag icon with count badge.
- **Add a user icon** (links to Sign in; when signed in, links to Account).
- **Add a language switch icon** (Arabic / English).
- Wishlist heart access: from the user menu/Account and a header icon on desktop.

### Home page
- Keep all existing sections.
- **Add "Shop by category"** section (category tiles linking to filtered Shop). Use the categories from the filter sheet: Lips, Face, Eyes, Skincare.
- **Add "New offers"** section (discounted products, using the new sale badge/price style). Place it after "Best sellers".
- Replace the hard-coded "© 2025" with the current year.

### Item (product) card
- **Remove color swatches** from the card.
- **Add a sale treatment:** discount badge (e.g. "-24%") plus old price struck through next to the new price. Keep NEW / BESTSELLER / CULT FAVORITE badges; if a product has two badges, show sale first.
- **Add rating:** star icon + average (e.g. ★ 4.8) and review count in small muted text.
- Keep the add-to-bag "+" button and wishlist heart.

### Product page
- **Remove the shade/color selector** and the "No. 02 — Rose Petal" shade row. Keep size selector, quantity, ingredients, reviews, sticky "Add to bag" bar.
- Gallery thumbnails stay. The product data model has no `colors`/`shades` field.

### Cart and Checkout
- **Delivery method: one option only, preselected: "Standard Delivery"** (render it as the selected card; no Express option).
- **Payment method: one option only, preselected: "Cash on Delivery"** (remove Visa and PayPal; no "Add new").
- Because payment is cash on delivery, remove card-specific wording; keep "Secure payment"-style trust badges only if they still make sense (rename to "Pay when you receive").
- Keep promo code, order summary, totals and the Place Order button.
- Checkout should work as a **guest** (as the design says) and also prefill when signed in.

## 5. Pages to add (match the existing design language)

1. **Sign in:** email, password (show/hide toggle), "Forgot password?" link, submit, link to Sign up.
2. **Sign up:** full name, email, phone, password, confirm password, terms checkbox, submit, link to Sign in.
3. **Wishlist:** grid of saved products using the shared `ProductCard`, empty state, remove button. Counts match the "Wishlist · saved" row in Account.

Full page list:

| Route (under `/[locale]`) | Page |
|---|---|
| `/` | Home |
| `/shop` | Product listing + filters |
| `/product/[slug]` | Product details |
| `/cart` | Bag |
| `/checkout` | Delivery & payment |
| `/account` | Account + order tracking |
| `/wishlist` | Wishlist |
| `/sign-in`, `/sign-up` | Auth |
| `not-found`, `error` | Friendly 404 and error pages |

## 6. Responsive design (you design tablet and desktop)

Mobile-first. Breakpoints: `sm 640`, `md 768`, `lg 1024`, `xl 1280`. Page container `max-w-7xl` centered with side padding.

- **Navbar:** mobile as designed. From `lg`: logo, category links, wide search field, then language, user, wishlist and bag icons.
- **Home:** hero becomes image + text two-column on `lg`. Product grids go 2 → 3 (`md`) → 4 (`lg`). Horizontal "New arrivals" scroller can become a grid on `lg`. Reviews in 3 columns. Footer in multi-column layout.
- **Shop:** mobile uses the filter bottom sheet exactly as designed. From `lg`, filters become a **left sidebar** (same controls, same chips), with active-filter chips above the grid and a 3–4 column grid.
- **Product page:** from `md`, gallery on one side (thumbnails below or left) and info on the other, with the info column sticky. The sticky bottom "Add to bag" bar stays on mobile only; on desktop it is an inline button.
- **Cart/Checkout:** from `lg`, two columns: items/forms on the left, **sticky order summary** on the right.
- **Account:** from `lg`, left navigation (Orders, Wishlist, Addresses, Support) with the current order card as the main content.
- **Auth pages:** centered card, max width about 440px.

## 7. Internationalization (Arabic / English) and RTL

- Locale in the URL: `/ar/...` and `/en/...` (App Router `[locale]` segment, middleware redirects `/` to the preferred locale). Default: Arabic (`ar`), set in one config constant (`DEFAULT_LOCALE`).
- Translations in simple JSON files (`messages/en.json`, `messages/ar.json`) with a tiny `t()` helper. Do not add an i18n library unless it truly simplifies the code.
- Set `<html lang dir>` per locale (`dir="rtl"` for Arabic).
- Use Tailwind **logical utilities** (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`) instead of left/right. Mirror directional icons (arrows, chevrons) in RTL. Do **not** mirror logos, phone numbers or product photos.
- Product data has `name_en`/`name_ar` (and description) fields.
- Numbers, currency and dates formatted with `Intl.NumberFormat` / `Intl.DateTimeFormat` for the active locale.
- Currency comes from one config value (`CURRENCY`); the design shows `$`, so keep `$` unless told otherwise.
- The language switch keeps the user on the same page and preserves query params.

## 8. Data and API layer

There is no backend yet. Build against a clean API boundary so it can be swapped later:

- `lib/api/client.ts`: one Axios instance (`baseURL` from env, timeout, `withCredentials`, response interceptor that maps errors to a simple shape).
- `lib/api/*.ts`: functions such as `getProducts(params)`, `getProduct(slug)`, `getCategories()`, `login()`, `register()`, `getOrders()`, `placeOrder()`.
- Until the real API exists, these functions return **mock data** from `/mocks` (typed with the same TypeScript types as the future API). Switching to the real API should only change this folder.
- Product type (no colors): `id, slug, name, description, price, compareAtPrice?, rating, reviewCount, images[], category, sizes[], badges[], inStock, ingredients[]`.
- Use **consistent mock data** across screens. The design screenshots contain inconsistencies (e.g. "Velvet Lip Tint" vs "Velvet Kiss Lipstick", different customer names, Visa vs PayPal); normalise them into one catalog and one demo user.
- Listing filters (category, skin type, price, brand, sort, page) live in the **URL search params** so pages are shareable and indexable.
- "Load more products" fetches the next page and appends.

## 9. State management (Redux Toolkit, minimal)

Slices: `cart`, `wishlist`, `auth`. Nothing else.

- Cart and wishlist persist for guests (localStorage, wrapped in try/catch and loaded after hydration to avoid hydration mismatches).
- Selectors compute subtotal, discount (promo code, e.g. `UPPING10` = 10%), total and item count.
- Quantity limit per item (the design shows "Limit 3 per order").
- Free shipping message uses a threshold constant.

## 10. Accessibility (WCAG 2.2 AA)

- Semantic HTML: one `h1` per page, ordered headings, `header/nav/main/footer`, lists for grids, real `button` / `a` elements.
- "Skip to content" link; visible focus rings that match the design; full keyboard support.
- Filter sheet and any modal: use native `<dialog>` or an equivalent that traps focus, closes on Esc, restores focus, and sets `aria-modal`.
- Color contrast of at least 4.5:1 for text. Check the small muted grey-rose text on cream/blush and adjust the token if it fails.
- Ratings expose a text alternative ("4.8 out of 5, 1,284 reviews"); decorative icons use `aria-hidden`; icon-only buttons have `aria-label` (in the active language).
- Delivery and payment choices are a real radio group (`fieldset` + `legend`). Quantity steppers are labeled; cart count badge is announced.
- Forms: visible labels, `autocomplete` attributes, inline errors linked with `aria-describedby`, `aria-live` for cart/wishlist updates and form errors.
- Respect `prefers-reduced-motion`. Touch targets at least 44×44px. Layout works at 200% zoom.
- Meaningful `alt` text for product images (translated).

## 11. SEO

- Next.js Metadata API per page (`generateMetadata`): translated title, description, canonical, Open Graph, Twitter card.
- `hreflang` alternates between `/ar` and `/en`.
- `sitemap.ts` and `robots.ts` (disallow cart, checkout, account, auth pages and mark them `noindex`).
- **JSON-LD** on the product page (`Product` with `offers`, `aggregateRating`), `BreadcrumbList`, and `Organization` on home.
- Clean slugs, server-rendered content for Home, Shop and Product pages (do not render main content client-only).
- Filtered shop URLs: canonical to the base listing unless it is a meaningful category.

## 12. Performance

- Use Server Components by default; add `"use client"` only where interaction is needed.
- `next/image` with correct `sizes`, `priority` only for the hero/LCP image, blur or fixed aspect ratio placeholders to prevent layout shift.
- `next/font` with `display: swap`, only the weights used.
- Lazy-load below-the-fold sections and the filter sheet (`next/dynamic`).
- No heavy dependencies; check bundle size with the Next.js analyzer once.
- Targets (mobile, Lighthouse): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95; LCP < 2.5s, CLS < 0.1, INP < 200ms.

## 13. Security

- Auth tokens in **httpOnly, Secure, SameSite cookies** set by the backend; never store tokens in localStorage or Redux. Until a backend exists, the mock auth must be clearly marked as a placeholder.
- Security headers in `next.config` (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors`, `Permissions-Policy`).
- Never expose secrets: only `NEXT_PUBLIC_*` variables for public values; provide `.env.example`.
- Validate and trim all form input on the client (simple hand-written validators) and assume the server validates again. Do not use `dangerouslySetInnerHTML` except for JSON-LD (serialize safely).
- Password fields: correct `type`, no logging of sensitive data, no sensitive data in URLs.
- External links use `rel="noopener noreferrer"`.
- Redirect targets (e.g. after sign in) must be validated as same-origin relative paths.
- Run `npm audit`; pin dependency versions.
- Cart totals shown in the UI are for display only; note in the README that the server must recalculate prices, discounts and totals.

## 14. Testing

- **Unit/component (Vitest + RTL):** `ProductCard` (sale price, rating, no swatches), `QuantityStepper`, `Rating`, cart reducer and selectors (add, remove, quantity limit, promo code, totals), language switch (sets `dir`), form validators.
- **Accessibility:** run `jest-axe` / `axe-core` on key components and pages.
- **E2E (Playwright), mobile and desktop viewports, English and Arabic:**
  1. Browse Home → Shop → apply filters → open product → add to bag.
  2. Cart → apply `UPPING10` → checkout as guest (Standard Delivery + Cash on Delivery preselected) → place order.
  3. Sign up → sign in → add to wishlist → see it in Wishlist.
  4. Switch language and confirm RTL layout and translated content.
- Add `npm run test`, `npm run test:e2e` and `npm run lint` scripts. Lint and type-check must pass with zero errors.

## 15. Suggested project structure

```
src/
  app/[locale]/
    layout.tsx, page.tsx
    shop/page.tsx
    product/[slug]/page.tsx
    cart/page.tsx
    checkout/page.tsx
    account/page.tsx
    wishlist/page.tsx
    sign-in/page.tsx
    sign-up/page.tsx
    not-found.tsx, error.tsx
  components/
    ui/          (Button, Chip, Badge, Rating, BottomSheet, Input...)
    layout/      (Navbar, Footer, LanguageSwitch)
    product/     (ProductCard, ProductGallery, SizeSelector, Reviews, Ingredients)
    cart/        (CartItem, OrderSummary, PromoCode)
    checkout/    (AddressCard, DeliveryMethod, PaymentMethod)
  lib/
    api/         (client.ts, products.ts, auth.ts, orders.ts)
    i18n/        (config.ts, getDictionary.ts, format.ts)
    utils/
  store/         (index.ts, cartSlice.ts, wishlistSlice.ts, authSlice.ts)
  mocks/         (products.ts, reviews.ts, orders.ts, user.ts)
  messages/      (en.json, ar.json)
  types/
tests/           (unit, e2e)
```

## 16. Work plan (do in this order, one commit per step)

1. Project setup: Next.js + TS + Tailwind, linting, formatting, env example, Vitest, Playwright.
2. Design tokens, fonts, shared UI components.
3. i18n + RTL foundation, Navbar, Footer, language switch.
4. Types, mock data, API layer, Redux store.
5. Home page (with new sections).
6. Shop page + filters (sheet on mobile, sidebar on desktop) + URL params.
7. Product page.
8. Cart + Checkout.
9. Sign in, Sign up, Wishlist, Account/Order tracking.
10. SEO (metadata, sitemap, robots, JSON-LD), security headers.
11. Accessibility pass, performance pass.
12. Tests, README (setup, decisions, assumptions, how to replace mocks with the real API).

## 17. Definition of done

- Mobile screens match the designs; tablet and desktop are responsive and consistent with them.
- All listed changes in section 4 and pages in section 5 are implemented.
- Arabic (RTL) and English both work on every page.
- No unused dependencies; code is simple and readable, with no dead code.
- Lint, type-check and all tests pass; Lighthouse targets in section 12 are met.
- README explains how to run, test, build, and connect the real backend.
