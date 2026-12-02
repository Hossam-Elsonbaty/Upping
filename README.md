# Upping

Upping is a mobile-first, bilingual Arabic/English cosmetics storefront built with Next.js App Router and TypeScript.

## Run locally

```powershell
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The default locale is `/ar`; `/en` is available through the language switch.

## Scripts

- `npm run dev` - start development mode
- `npm run build` - create a production build
- `npm run lint` - lint the source
- `npm run typecheck` - run TypeScript
- `npm run test` - run Vitest and React Testing Library
- `npm run test:e2e` - run Playwright mobile and desktop flows

To run Playwright against the production server, run `npm run build`, set `$env:PLAYWRIGHT_PRODUCTION = "1"` in PowerShell, then run `npm run test:e2e`. Playwright starts `npm run start -- --port 3100`.

## Implementation assumptions

- The repository uses mock catalog, order, and auth data until a backend is connected.
- Unsplash image URLs are demo assets and should be replaced with licensed store media.
- The product card sale treatment uses `compareAtPrice`.
- Checkout totals are display-only; a production server must recalculate prices, discounts, shipping, and totals.
- Mock authentication is not real authentication. It does not issue or store tokens.
- Desktop and tablet layouts are inferred responsively because only mobile designs were supplied.
- There is no real payment integration; checkout offers Cash on Delivery only.

## Backend integration

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` for a real API.

The Axios client lives in `src/lib/api/client.ts`. API functions under `src/lib/api/*.ts` currently return typed mock data. Replace those implementations without changing page or component contracts.

## State

Redux Toolkit is used only for guest cart, wishlist, and demo auth state. Cart and wishlist are saved in localStorage with guarded try/catch hydration. Passwords and auth tokens are never stored locally.

## Dependencies

- `next`, `react`, `react-dom`: App Router UI and rendering
- `tailwindcss`: utility-first styling and design tokens
- `axios`: shared HTTP boundary
- `@reduxjs/toolkit`, `react-redux`: limited cross-page client state
- `vitest`, `@testing-library/*`, `jest-axe`: component and accessibility tests
- `@playwright/test`: responsive end-to-end tests

No UI kit or i18n library is used.

## Known limitations

- **Mock data and images:** Catalog products, reviews, order status, and the optimized Unsplash demo images in `public/images` are placeholders. Replace them with licensed store media.
- **Home LCP target:** Mobile Lighthouse measured Home LCP at a 3.10 s median over three production runs with the hero image at quality 75, preloaded, and using responsive sizes (Lighthouse 12.8.2 with Edge Chromium). The target is below 2.5 s and remains unmet; no further image-quality reduction was made.
- **Mock authentication:** Sign-in and sign-up use local demo functions in `src/lib/api/auth.ts`; no password or auth token is stored.
- **Mock order placement:** Checkout shows a successful order locally only. It does not send an order or process payment.
- **Server-side totals:** The UI discounts and totals are display estimates. The server must recalculate prices, discounts, shipping, and totals before charge or fulfillment.
- **Backend replacement:** Replace implementations in `src/lib/api/*.ts` and keep the current typed function contracts. Configure `NEXT_PUBLIC_API_BASE_URL` for a real API. Production auth must use httpOnly, Secure, SameSite cookies.
