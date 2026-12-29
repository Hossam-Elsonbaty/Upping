# Upping storefront rebrand

[Open the visual comparison](index.html) locally to switch page, language and viewport. Click an image to see it at full size. The 68 PNGs cover both versions of each state. Cart and checkout contain the same Velvet Lip Tint variant.

## Mobile Lighthouse

The scores below are medians of three mobile runs per route per build. The paired run alternated versions in the same headless Edge session. [Before results](before/lighthouse-mobile.json) and [after results](after/lighthouse-mobile.json) include every run.

| English route | Performance before → after | LCP before → after | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- | --- |
| Home | 100 → 100 | 818 → 835 ms | 100 | 100 | 100 |
| Shop | 100 → 100 | 1,081 → 1,112 ms | 100 | 100 | 100 |
| Product | 100 → 100 | 949 → 972 ms | 100 | 100 | 100 |
| Cart | 100 → 100 | 1,086 → 1,142 ms | 100 | 100 | 69 |

Accessibility, Best Practices and SEO were unchanged. Cart is intentionally marked noindex. Median CLS was zero on every route. Median LCP increased by 17–56 ms. An initial separate run showed variable blocking times and lower scores. The final comparison used one Fraunces weight, deferred the footer image and measured the two versions together. Local results do not predict deployed performance.

The storefront rejects production builds with mock mode enabled. For these checks I used isolated copies with that launch check omitted only in the copies. Both ran Next.js production builds with the same offline catalog and a seeded cart. Lighthouse retained storage to keep Cart populated. The checked-in launch guard, API and backend are unchanged. Live API responses and Turnstile were outside this comparison.

## Decisions

- The supplied PNGs match the kit. The wordmark uses a 96 px minimum width, lossless WebP with PNG fallback at 360 and 720 px, and the original orientation in both languages. Replace the raster exports when an SVG becomes available. The palette board stays out of public assets.
- I chose Fraunces 700 over the regular-only DM Serif Display to keep the existing bold hierarchy without synthetic bold. English UI and body text use Inter. Arabic uses Cairo throughout.
- The light mock carousel uses sand and green or gold tints. Text over photography uses a transparent forest gradient. Gold surfaces use forest text. On sand and white, sale text uses dark gold and stars use the dedicated rating color. The tab indicator is decorative and the bold label and current-page attribute identify the active item.
- Header and footer links use their respective green and beige logos. The announcement, newsletter and footer use deep green. The test ribbon uses the kit's warning pair. WhatsApp retains its own colors.
- The mobile menu is hidden at desktop width. The 1280 px drawer capture was made by opening it at 390 px and resizing. The normal desktop collections menu is included separately.
- The Shop tests now cover the existing 24-product pagination. Best Sellers still checks scroll preservation on Load more. A space between the bag label and count aligns the accessible name with the displayed text. The global error document reuses its heading for the page title.

## Screenshots

| State | EN 390 | AR 390 | EN 1280 | AR 1280 |
| --- | --- | --- | --- | --- |
| Home | [Before](before/en-390-home.png) · [After](after/en-390-home.png) | [Before](before/ar-390-home.png) · [After](after/ar-390-home.png) | [Before](before/en-1280-home.png) · [After](after/en-1280-home.png) | [Before](before/ar-1280-home.png) · [After](after/ar-1280-home.png) |
| Shop | [Before](before/en-390-shop.png) · [After](after/en-390-shop.png) | [Before](before/ar-390-shop.png) · [After](after/ar-390-shop.png) | [Before](before/en-1280-shop.png) · [After](after/en-1280-shop.png) | [Before](before/ar-1280-shop.png) · [After](after/ar-1280-shop.png) |
| Product | [Before](before/en-390-product.png) · [After](after/en-390-product.png) | [Before](before/ar-390-product.png) · [After](after/ar-390-product.png) | [Before](before/en-1280-product.png) · [After](after/en-1280-product.png) | [Before](before/ar-1280-product.png) · [After](after/ar-1280-product.png) |
| Cart | [Before](before/en-390-cart.png) · [After](after/en-390-cart.png) | [Before](before/ar-390-cart.png) · [After](after/ar-390-cart.png) | [Before](before/en-1280-cart.png) · [After](after/en-1280-cart.png) | [Before](before/ar-1280-cart.png) · [After](after/ar-1280-cart.png) |
| Checkout | [Before](before/en-390-checkout.png) · [After](after/en-390-checkout.png) | [Before](before/ar-390-checkout.png) · [After](after/ar-390-checkout.png) | [Before](before/en-1280-checkout.png) · [After](after/en-1280-checkout.png) | [Before](before/ar-1280-checkout.png) · [After](after/ar-1280-checkout.png) |
| Sign in | [Before](before/en-390-sign-in.png) · [After](after/en-390-sign-in.png) | [Before](before/ar-390-sign-in.png) · [After](after/ar-390-sign-in.png) | [Before](before/en-1280-sign-in.png) · [After](after/en-1280-sign-in.png) | [Before](before/ar-1280-sign-in.png) · [After](after/ar-1280-sign-in.png) |
| Mobile drawer | [Before](before/en-390-menu.png) · [After](after/en-390-menu.png) | [Before](before/ar-390-menu.png) · [After](after/ar-390-menu.png) | [Before](before/en-1280-mobile-menu.png) · [After](after/en-1280-mobile-menu.png) | [Before](before/ar-1280-mobile-menu.png) · [After](after/ar-1280-mobile-menu.png) |
| Desktop menu | — | — | [Before](before/en-1280-menu.png) · [After](after/en-1280-menu.png) | [Before](before/ar-1280-menu.png) · [After](after/ar-1280-menu.png) |
| Toast | [Before](before/en-390-toast.png) · [After](after/en-390-toast.png) | [Before](before/ar-390-toast.png) · [After](after/ar-390-toast.png) | [Before](before/en-1280-toast.png) · [After](after/en-1280-toast.png) | [Before](before/ar-1280-toast.png) · [After](after/ar-1280-toast.png) |

## Verification

- 65 unit tests passed, including WCAG luminance calculations for every listed token pairing and a check of all 26 Tailwind aliases.
- 64 storefront Playwright tests passed in production mode. Overflow checks covered 360, 390, 768 and 1280 px. All 68 screenshots decoded at the requested widths.
- [Axe results](axe.txt) show zero violations across 68 audits. The main suite covered 32 states in each language. Four more checks used isolated test routes to render the email verification form, announcement, staging ribbon, localized error boundary and global error document. These fixtures were confined to the comparison copy. The global error page retains the existing English copy in both flows.
- Searches for legacy color hex values, CSS variables and Tailwind classes returned no matches. Product names and URL slugs are unchanged.
