# AdSense Root Cause Report

**Domain:** `https://imagereshaper.com`  
**Audit date:** 16 December 2026  
**Confirmed rejection reason:** `UNKNOWN`

## 1. Account & Rejection Evidence Status

| Item | Local Status | Notes |
| --- | --- | --- |
| Exact AdSense rejection message / category | **Unavailable (`UNKNOWN`)** | No AdSense dashboard screenshots, policy-center notices, or rejection emails are present in the repository or accessible from this environment. |
| Rejection date | **Unavailable** | Cannot be confirmed without AdSense account access. |
| AdSense review status | **Unavailable** | External account state was not accessed or modified. |
| AdSense site verification status (account-side) | **Unavailable** | On-site signals (`<meta name="google-adsense-account" content="ca-pub-1666138461833732">` and `https://imagereshaper.com/ads.txt`) are verified live; whether the AdSense dashboard marked ownership verified is owner-only evidence. |

Prior audits in [`docs/site-audit.md`](docs/site-audit.md) and [`docs/adsense-readiness.md`](docs/adsense-readiness.md) (6 October 2026) likewise noted that the exact rejection reason was unavailable and treated "low-value content" as an unconfirmed hypothesis.

## 2. Confirmed Technical & Content Issues (Directly Observed)

These defects were observed directly on the live site and/or in the repository before remediation:

1. **404 page inherited root canonical metadata (`https://imagereshaper.com`)**: Live inspection of `https://imagereshaper.com/nonexistent-audit-404` showed `<link rel="canonical" href="https://imagereshaper.com"/>` inherited from `app/layout.tsx` alongside `noindex`. *(Fixed in `app/layout.tsx`.)*
2. **Redundant empty `app/ads.txt/` directory**: Present in the repository alongside `public/ads.txt`. *(Removed empty directory.)*
3. **Production dependency vulnerabilities**: `npm audit --omit=dev` previously exited with code 1 due to real vulnerabilities in `next` (`16.3.8`, critical advisories) and `semver` (`sharp` transitive, moderate), compounded in sandboxed runs by offline registry resolution failure (`ENOTFOUND registry.npmjs.org`). *(Patched `next` and `eslint-config-next` to `16.5.2` and ran `npm audit fix`; production audit now reports 0 vulnerabilities.)*
4. **Factual copy contradictions**:
   - `png-to-jpg` FAQ claimed transparent pixels are filled with white, whereas the UI provides a background color picker. *(Fixed.)*
   - `content/hubs.ts` (`faviconContent`) implied `192` and `512` px sizes were exported alongside `16/32/48/180`, whereas `FaviconGeneratorTool` exports `16, 32, 48, 180` and `favicon.ico`. *(Fixed.)*
   - `compress-to-100kb` and `compress-to-200kb` metadata/registry descriptions said "JPG or WebP" inputs when PNG is also accepted and converted. *(Fixed.)*
5. **Uneven / sparse tool and contact pages**: Several pages (`/webp-to-jpg`, `/webp-to-png`, `/compress-to-200kb`, `/compress-jpg`, `/compress-png`, `/compress-webp`, `/image-to-base64`, `/favicon-generator`, `/contact`) had minimal supporting explanation or single-item FAQs. *(Enriched with accurate, task-specific guidance and measured examples.)*
6. **Consent and AdSense activation flags incomplete in `.env.production`**: `NEXT_PUBLIC_CMP_SCRIPT_URL`, `NEXT_PUBLIC_ADSENSE_INLINE_SLOT`, `NEXT_PUBLIC_CONSENT_CONFIGURED`, `NEXT_PUBLIC_ADS_APPROVED`, and `NEXT_PUBLIC_ADS_ENABLED` are unset/false by design until approval and CMP verification. *(Verification is now explicitly separated from serving in `config/features.ts`.)*

## 3. Suspected / Unconfirmed Causes (Hypotheses Only)

Without the actual AdSense policy-center rejection notice, none of the following can be confirmed as the cause of prior rejections:

- **Low-value content / thin utility pages**: Plausible if earlier deployments (before commit `14f2c3c`) or sparse pair/compressor landings looked template-driven to automated classifiers.
- **Insufficient original editorial substance or traffic maturity**: Plausible for a newly launched domain with limited search visibility and no Search Console performance verification here.
- **Site ownership verification method mismatch**: Possible if the AdSense account expected the `adsbygoogle.js` snippet rather than `google-adsense-account` meta + `ads.txt`, though meta tag and `ads.txt` are both official Google-supported methods.
- **Missing CMP**: Do **not** treat missing CMP configuration as a confirmed rejection reason; CMP is required for serving personalized/EU ads once approved and active, and ads remained disabled.

## 4. What Was Not Broken on Live Production

Live inspection on 16 December 2026 confirmed that `https://imagereshaper.com` was **not** unreachable, under construction, blocking Google crawlers, or missing `ads.txt`:
- HTTPS, `www` → apex `301`, `image-tools1.vercel.app` → apex `301`, `robots.txt`, `sitemap.xml`, and `ads.txt` all returned expected responses.
- `Googlebot`, `Mediapartners-Google`, and `Google-Display-Ads-Bot` all received HTTP `200` with identical server-rendered HTML and zero crawler cloaking.
