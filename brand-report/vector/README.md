# Upping SVG verification

## File sizes

Bytes on disk. The inline wordmark uses the generated path data in the page HTML and requires no image request.

| File | Before | After |
| --- | ---: | ---: |
| `public/brand/green-360.png` | 17672 | Removed |
| `public/brand/green-360.webp` | 11854 | Removed |
| `public/brand/green-720.png` | 37957 | Removed |
| `public/brand/green-720.webp` | 23066 | Removed |
| `public/brand/beige-360.png` | 22142 | Removed |
| `public/brand/beige-360.webp` | 14814 | Removed |
| `public/brand/beige-720.png` | 47147 | Removed |
| `public/brand/beige-720.webp` | 28904 | Removed |
| `public/brand/gold-360.png` | 21707 | Removed |
| `public/brand/gold-360.webp` | 14630 | Removed |
| `public/brand/gold-720.png` | 46011 | Removed |
| `public/brand/gold-720.webp` | 28694 | Removed |
| `public/brand/email/upping-logo-green.png` | 32732 | 18254 |
| `public/brand/email/upping-logo-beige.png` | 41865 | 18306 |
| `public/brand/icon-16.png` | 411 | 350 |
| `public/brand/icon-32.png` | 807 | 705 |
| `src/app/apple-icon.png` | 5254 | 3673 |
| `public/brand/icon-192.png` | 5661 | 3955 |
| `public/brand/icon-512.png` | 13092 | 11781 |
| `src/app/favicon.ico` | 1256 | 1093 |
| `src/app/opengraph-image.png` | 57878 | 31658 |
| `brand/upping-logo.svg` | — | 3906 |
| `src/components/ui/logo-paths.ts` | — | 3857 |
| `src/app/icon.svg` | — | 722 |
| `public/brand/icon-maskable-512.png` | — | 11173 |

## Decisions

The supplied artwork contains seven vector paths. The third is the leaf and arrow cut-out. The source uses the requested 64 308 896 408 viewBox. The XMP block, Illustrator comment, style class and editor attributes were removed. Original PNGs remain in brand/source.

The wordmark uses the existing green, sand and gold tokens. Green on sand and white, and beige or gold on green, satisfy the brand contrast targets. Inline SVG inherits no RTL mirroring. The maskable icon uses 20% padding on each side. Email PNGs retain the existing URLs and measure 480 × 219.

## Screenshots

| Language and viewport | Header | Footer | Sign in | Favicon |
| --- | --- | --- | --- | --- |
| en · 390px | [View](en-390-header.png) | [View](en-390-footer.png) | [View](en-390-sign-in.png) | [View](en-390-favicon.png) |
| en · 1280px | [View](en-1280-header.png) | [View](en-1280-footer.png) | [View](en-1280-sign-in.png) | [View](en-1280-favicon.png) |
| ar · 390px | [View](ar-390-header.png) | [View](ar-390-footer.png) | [View](ar-390-sign-in.png) | [View](ar-390-favicon.png) |
| ar · 1280px | [View](ar-1280-header.png) | [View](ar-1280-footer.png) | [View](ar-1280-sign-in.png) | [View](ar-1280-favicon.png) |

Header logo captures at [1×](en-390-logo-1x.png), [2×](en-390-logo-2x.png) and [3×](en-390-logo-3x.png) are also available for each language and width.

## Verification

The production-mode build passed with an isolated copy using the existing mock catalog. The launch guard in the repository remains unchanged. The local comparison used Edge and three mobile Lighthouse runs per route.

| Route | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 99 | 100 | 100 | 100 | 1214 ms |
| Shop | 100 | 100 | 100 | 100 | 1214 ms |
| Product | 99 | 100 | 100 | 100 | 1138 ms |

[All Lighthouse runs](lighthouse-mobile.json)

65 unit tests and 79 production Playwright tests passed. The separate favicon color-scheme test passed. Axe reported zero violations across 64 states. Typecheck and lint passed.

The header SVG is rendered inline and makes no logo image request. The screenshots show the same seven paths at 1×, 2× and 3×. Favicon screenshots show the SVG opened in the browser. The browser test also checked its light and dark colors.

The first browser run exposed stale raster selectors and an asynchronous card assertion. The selectors and wait were corrected, and the full suite passed on rerun. No backend or dashboard files changed.
