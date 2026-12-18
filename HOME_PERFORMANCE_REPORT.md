# Home performance and Turnstile follow-up

## Diagnosis

The published S2 benchmark ran with `NEXT_PUBLIC_TURNSTILE_SITE_KEY` unset. Six further Lighthouse traces alternating the existing S1 and S2 production builds recorded zero Cloudflare requests. The S2 traces varied from 348 to 2,510 ms TBT, and the 93-to-82 score drop did not reproduce consistently. The blocking work visible in the S2 traces was first-party scripting and layout. Both old builds made 16 background route-data requests on Home. The old S2 initial JavaScript also contained the Turnstile widget implementation, even with its site key unset, so the traces rule out the external script as the cause of that run. They cannot isolate a single cause for the historical score change.

## Changes

- The five protected forms load the widget's JavaScript chunk and Cloudflare script after focus, pointer interaction, or after a scroll brings the form into view. A form visible on arrival waits for interaction. The configured widget keeps its layout space and the forms still wait for a token before submission.
- Home navigation and catalog links no longer prefetch route data automatically. Links retain client-side navigation on click. The final three Home runs recorded zero background route-data requests and zero Cloudflare requests with a public Turnstile test key configured. The widget implementation was absent from the initial JavaScript referenced by the Home HTML.
- Two browser tests passed against the production storefront and seeded API using a local widget stub. They cover deferred activation and action tokens for sign-up, sign-in, forgot password, newsletter and guest checkout, plus widget exclusion for signed-in checkout. The seven existing carousel cases passed. Production build, lint, TypeScript and the generated API contract check passed.

## Mobile Lighthouse

Each value is the median of three Lighthouse mobile runs against the local production build and seeded API, with a public Turnstile test key configured. CLS is rounded to three decimal places. Home's three performance scores were 77, 100 and 95, and TBT ranged from 66 to 1,075 ms. The median met the target with variability across individual runs.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 95 | 100 | 100 | 100 | 916 ms | 0 | 247 ms |
| Shop | 97 | 100 | 100 | 100 | 830 ms | 0 | 197 ms |
| Product | 97 | 100 | 100 | 100 | 826 ms | 0 | 191 ms |
| Cart | 99 | 100 | 100 | 69 | 1044 ms | 0.036 | 118 ms |
| Checkout | 99 | 100 | 100 | 66 | 712 ms | 0 | 131 ms |
| Verify email | 99 | 100 | 100 | 66 | 804 ms | 0 | 117 ms |
| Forgot password | 99 | 100 | 100 | 66 | 778 ms | 0 | 144 ms |
| Reset password | 99 | 100 | 100 | 66 | 772 ms | 0 | 128 ms |
| Confirmation | 99 | 100 | 100 | 66 | 1170 ms | 0.002 | 118 ms |

[Final run samples and medians](test-results/home-followup/lighthouse-mobile.json) · [Alternating S1 and S2 traces](test-results/home-followup/profile-before.json)

## Backend handoff

This follow-up changed zero backend files and needs zero API changes. The previously delivered S2 contract adds `emailVerified` to customer responses, structured OTP reasons on the existing validation error envelope, and the `email_not_verified` reason for review rejection. Those are already consumed by the storefront.

These are the backend files whose contents I changed during S2, relative to `UppingBackend/`. S1 used the existing API and made no backend source changes.

- `README.md`
- `openapi/store.json`
- `Upping.Api/Modules/Catalog/Features/CustomerReviews/CustomerReviews.cs`
- `Upping.Api/Modules/Identity/Contracts/IOtpStore.cs`
- `Upping.Api/Modules/Identity/Features/CustomerAccount/CustomerAccounts.cs`
- `Upping.Api/Modules/Identity/Features/CustomerSession/CustomerSessions.cs`
- `Upping.Api/Modules/Identity/Features/CustomerSession/DevelopmentPickupEmailSender.cs`
- `Upping.Api/Modules/Identity/Features/CustomerSession/PostgresOtpStore.cs`
- `Upping.Api/Modules/Identity/Features/StaffPasswordReset/StaffPasswordReset.cs`
- `Upping.Tests/OtpTests.cs`

The OpenAPI exporter also rewrote `openapi/admin.json` and `openapi/pos.json` with the same checked-in content. The staff password reset edit adapted its existing OTP caller to the result enum. Later staff activation work in the backend history is separate.

<details>
<summary>Earlier reports and screenshot files in the sibling docs folder</summary>

- `docs/storefront-s1/FOLLOWUP.md`
- `docs/storefront-s1/lighthouse-mobile.json`
- `docs/storefront-s1/mock-playwright-tests.txt`
- `docs/storefront-s1/REPORT.md`
- `docs/storefront-s1/screenshots/ar-1280-account.png`
- `docs/storefront-s1/screenshots/ar-1280-cart.png`
- `docs/storefront-s1/screenshots/ar-1280-checkout.png`
- `docs/storefront-s1/screenshots/ar-1280-confirmation.png`
- `docs/storefront-s1/screenshots/ar-1280-home.png`
- `docs/storefront-s1/screenshots/ar-1280-product.png`
- `docs/storefront-s1/screenshots/ar-1280-shop.png`
- `docs/storefront-s1/screenshots/ar-390-account.png`
- `docs/storefront-s1/screenshots/ar-390-cart.png`
- `docs/storefront-s1/screenshots/ar-390-checkout.png`
- `docs/storefront-s1/screenshots/ar-390-confirmation.png`
- `docs/storefront-s1/screenshots/ar-390-home.png`
- `docs/storefront-s1/screenshots/ar-390-product.png`
- `docs/storefront-s1/screenshots/ar-390-shop.png`
- `docs/storefront-s1/screenshots/en-1280-account.png`
- `docs/storefront-s1/screenshots/en-1280-cart.png`
- `docs/storefront-s1/screenshots/en-1280-checkout.png`
- `docs/storefront-s1/screenshots/en-1280-confirmation.png`
- `docs/storefront-s1/screenshots/en-1280-home.png`
- `docs/storefront-s1/screenshots/en-1280-product.png`
- `docs/storefront-s1/screenshots/en-1280-shop.png`
- `docs/storefront-s1/screenshots/en-390-account.png`
- `docs/storefront-s1/screenshots/en-390-cart.png`
- `docs/storefront-s1/screenshots/en-390-checkout.png`
- `docs/storefront-s1/screenshots/en-390-confirmation.png`
- `docs/storefront-s1/screenshots/en-390-home.png`
- `docs/storefront-s1/screenshots/en-390-product.png`
- `docs/storefront-s1/screenshots/en-390-shop.png`
- `docs/storefront-s2/lighthouse-mobile.json`
- `docs/storefront-s2/REPORT.md`
- `docs/storefront-s2/screenshots/ar-1280-confirmation.png`
- `docs/storefront-s2/screenshots/ar-1280-forgot-password.png`
- `docs/storefront-s2/screenshots/ar-1280-reset-password.png`
- `docs/storefront-s2/screenshots/ar-1280-verify-email.png`
- `docs/storefront-s2/screenshots/ar-390-confirmation.png`
- `docs/storefront-s2/screenshots/ar-390-forgot-password.png`
- `docs/storefront-s2/screenshots/ar-390-reset-password.png`
- `docs/storefront-s2/screenshots/ar-390-verify-email.png`
- `docs/storefront-s2/screenshots/en-1280-confirmation.png`
- `docs/storefront-s2/screenshots/en-1280-forgot-password.png`
- `docs/storefront-s2/screenshots/en-1280-reset-password.png`
- `docs/storefront-s2/screenshots/en-1280-verify-email.png`
- `docs/storefront-s2/screenshots/en-390-confirmation.png`
- `docs/storefront-s2/screenshots/en-390-forgot-password.png`
- `docs/storefront-s2/screenshots/en-390-reset-password.png`
- `docs/storefront-s2/screenshots/en-390-verify-email.png`

</details>
