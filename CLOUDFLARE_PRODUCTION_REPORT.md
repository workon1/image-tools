# ImageReshaper — Cloudflare Production Cutover Report

**Date:** 2026-12-16  
**Final Production URL:** https://imagereshaper.com  
**Cloudflare Preview URL:** https://imagereshaper-preview.image-tools.workers.dev  

---

## Summary Classification

- **PRODUCTION:** VERIFIED — Live HTTPS apex, HTTP→HTTPS redirects, WWW→apex redirects, zero console/CSP errors, 45/45 indexable routes, and all browser image workflows are verified on the Git-deployed `imagereshaper` static Worker (`ad2f152f-7538-42e8-9372-e5efc3a0bacc`, built automatically from `main` commit `15f39c7` via `Workers Builds: imagereshaper`).
- **HOSTING:** FREE STATIC (`imagereshaper` Workers Static Assets, `has_assets: true`, `has_modules: false`, `subscriptions: []`, `$0.00/month`).
- **SEO:** VERIFIED — All 45 sitemap URLs return `HTTP 200` with unique titles/descriptions, self-referencing HTTPS canonicals, single H1 headings, `index, follow` meta robots, valid JSON-LD, intact `robots.txt`, working 9/9 `_redirects` aliases, `HTTP 404` + `noindex` (no canonical) on unknown URLs, and `X-Robots-Tag: noindex, nofollow` isolated to the preview Worker.
- **ADSENSE:** VERIFICATION READY — Ownership meta tag `ca-pub-1666138461833732` is present on all 45 sitemap routes, `/ads.txt` serves `google.com, pub-1666138461833732, DIRECT, f08c47fec0942fa0`, `0` ad scripts load (`NEXT_PUBLIC_ADS_ENABLED=false`, `NEXT_PUBLIC_ADS_APPROVED=false`), and review has not been requested. Unavailable Google CMP configuration is NOT a blocker to submitting an AdSense review (it gates GA4 activation and future EEA/UK/CH ad serving after approval).

---

## 1. Deployment & Git State

| Item | Value |
| --- | --- |
| **Cloudflare Account ID** | `4e06dc35eff84e26079fd5430563fa41` |
| **Cloudflare Zone ID** | `f45eed376d9f9c77c5026f21db8f4b8a` (`Free Website`) |
| **Production Worker** | `imagereshaper` — Git-deployed Version ID `ad2f152f-7538-42e8-9372-e5efc3a0bacc` (`2026-12-16T09:46:46Z`, `has_assets: true`, `has_modules: false`) |
| **Preview Worker** | `imagereshaper-preview` — Version ID `f65ccf5b-7719-404a-9a13-9d323ff75785` (`X-Robots-Tag: noindex, nofollow`) |
| **Migration Branch Preserved** | `migrate-cloudflare-workers` (`4901e32`) |
| **Production Branch (`main`)** | Merged at `f45cb5d`; dependency/runtime fix deployed from `15f39c7` |
| **Vercel Rollback Target** | Project `image-tools1`, deployment `dpl_FYXEAJVMwmGicykmE2NguTN8ADiH` (`https://image-tools1-5vlc6dz64-workon1s-projects.vercel.app`) |
| **Automated Deployment Status** | Vercel Git auto-deploy disconnected (`vercel git disconnect --project image-tools1 --confirm-name image-tools1`). **Resolved & Verified:** Root cause of earlier `EUSAGE` failure (`52ead1fa-e2e2-44a9-ab51-a074e6574649`) was lockfile drift between local `npm 11.18.0` and Cloudflare Workers Builds `npm 10.9.2` (where `npm 10.9.2` resolves nested `wrangler`'s `@cloudflare/workers-utils@0.64.0` optional peer `vitest: ^4.1.0 || ^5.0.0` as `vitest@5.1.2` + `@types/node@26.6.12`). Added `.nvmrc` (`24.22.1`), `"packageManager": "npm@10.9.2"`, and regenerated `package-lock.json` via `npm@10.9.2 install --package-lock-only` (`0` removed, `0` version changes, root `vitest@3.2.7` preserved). Subsequent build `fb5913f4-be9b-4645-af88-27954699a9de` on `15f39c7` (`09:45:50Z`–`09:46:51Z`) succeeded and deployed `ad2f152f-7538-42e8-9372-e5efc3a0bacc`. |

---

## 2. DNS, SSL, & Redirect Verification

Checked via `dig`, `curl`, and Cloudflare API (`workers/domains/records`):

| Check | Result |
| --- | --- |
| **Custom Domain Binding** | `workers/domains/records` confirms `imagereshaper.com` -> service `imagereshaper` (`environment: production`, `cert_id: aaee939c-919f-4f32-9924-369e2ebd6603`, `enabled: true`) |
| **Nameservers (`NS`)** | `dee.ns.cloudflare.com.`, `justin.ns.cloudflare.com.` |
| **Apex (`A` / `AAAA`)** | Cloudflare proxy edges (`104.21.47.245`, `172.67.174.144`; `2606:4700:3030::6815:2ff5`, `2606:4700:3033::ac43:ae90`) |
| **`www` (`A` / `AAAA`)** | Cloudflare proxy edges (`172.67.174.144`, `104.21.47.245`; `2606:4700:3030::6815:2ff5`, `2606:4700:3033::ac43:ae90`) |
| **`http://imagereshaper.com/`** | `HTTP/1.1 301 Moved Permanently` -> `https://imagereshaper.com/` |
| **`http://imagereshaper.com/compress-to-100kb?q=1`** | `HTTP/1.1 301 Moved Permanently` -> `https://imagereshaper.com/compress-to-100kb?q=1` (preserves path & query) |
| **`http://imagereshaper.com/heic-to-jpg?ref=test`** | `HTTP/1.1 301 Moved Permanently` -> `https://imagereshaper.com/heic-to-jpg?ref=test` (preserves path & query) |
| **`https://imagereshaper.com/`** | `HTTP/2 200`, `server: cloudflare`, `strict-transport-security: max-age=63072000; includeSubDomains; preload`, `x-content-type-options: nosniff`, `x-frame-options: DENY`, `referrer-policy: strict-origin-when-cross-origin`, no `x-robots-tag` |
| **`https://www.imagereshaper.com/`** | `HTTP/2 301` -> `https://imagereshaper.com/` |
| **`https://www.imagereshaper.com/compress-to-100kb?q=1`** | `HTTP/2 301` -> `https://imagereshaper.com/compress-to-100kb?q=1` (preserves path & query) |
| **`http://www.imagereshaper.com/compress-to-100kb?q=1`** | `HTTP/1.1 301 Moved Permanently` -> `https://imagereshaper.com/compress-to-100kb?q=1` (preserves path & query) |
| **`https://image-tools1.vercel.app/`** | `301` -> `https://imagereshaper.com/` |
| **9 Tool Aliases (`_redirects`)** | All 9 routes (`/compress-image`, `/convert-image`, `/resize-image`, `/crop-image`, `/rotate-image`, `/flip-image`, `/optimize-image`, `/compress-image-to-100kb`, `/compress-image-to-200kb`) return `HTTP/2 301` and preserve `?src=test` |

### Email & Ownership DNS Preservation

- **`MX`:** `33 route1.mx.cloudflare.net.`, `59 route2.mx.cloudflare.net.`, `59 route3.mx.cloudflare.net.` (intact)
- **`TXT` (SPF):** `"v=spf1 include:_spf.mx.cloudflare.net ~all"` (intact)
- **`TXT` (Google Search Console Verification):** All 3 records preserved (`google-site-verification: google3f144776359defe9.html`, `google-site-verification: googleb05871e05fbec397.html`, `google-site-verification=JTgdI-LbS6jQ5HP7-Q_TMUYfn1oiscm4r-asFZoT81A`)

---

## 3. Repository, Clean-Checkout, & Security Checks

- **Clean-checkout `npm ci` compatibility:** Verified both `npm@10.9.2 ci` (`552` packages) and local `npm@11.18.0 ci` (`534` packages) pass against the updated lockfile with `0` removed dependencies and `0` version changes to existing packages (`vitest@3.2.7`, `@types/node@20.19.43` preserved; nested optional `vitest@5.1.2` scoped strictly under `node_modules/wrangler/node_modules/`).
- **`npm run verify`**: Passed — ESLint clean, `tsc --noEmit` clean, Vitest `15/15` test files (`70/70` tests passed).
- **`npm run security`**: Passed — `npm audit --omit=dev` reported `0 vulnerabilities`.
- **`npm run build -- --webpack` (clean checkout):** Compiled `53/53` static routes (`out/sitemap.xml` contains all `45` URLs).

---

## 4. Live SEO, Crawlers, & Route Verification

Tested directly against `https://imagereshaper.com`:

- **Sitemap (`/sitemap.xml`)**: `45/45` URLs returned `HTTP 200` (verified in Playwright `seoMeta` check across all 45 routes and direct `curl` confirmation on `/image-resizer` `HTTP/2 200`, `46,911 B`, canonical `https://imagereshaper.com/image-resizer`, `index, follow`, `ca-pub-1666138461833732`), exact self-referencing canonical URLs, `45/45` unique `<title>` tags, `45/45` unique `<meta name="description">` tags, single `<h1>` per page, and `0` `noindex` tags or headers.
- **Structured Data (JSON-LD)**: Parsed cleanly on `/` (`3` blocks), `/compress-to-100kb` (`4`), `/heic-to-jpg` (`4`), `/guides/compress-image-to-100kb` (`4`), `/about` (`2`), `/contact` (`2`).
- **Links & Staging Hygiene**: `0` broken internal links; `0` staging (`vercel.app` / `localhost`) references.
- **Crawler User-Agents (`Googlebot`, `Mediapartners-Google`, `Google-Display-Ads-Bot`)**: All returned `HTTP 200` with full static HTML and zero `X-Robots-Tag: noindex`.
- **404 Page (`/nonexistent-cf-cutover-404`)**: Returned `HTTP/2 404`, `<title>Page not found · Image Reshaper</title>`, `<meta name="robots" content="noindex, follow"/>`, and no `<link rel="canonical">`.
- **Preview Isolation (`https://imagereshaper-preview.image-tools.workers.dev/`)**: Confirmed `x-robots-tag: noindex, nofollow`.

---

## 5. Live Browser Functional Regression, Console Hygiene, & Performance

Executed in headless Chrome (`1440×900` desktop and `390×844` mobile) on `https://imagereshaper.com` after disabling Cloudflare Web Analytics injection:

### Verified Tool Workflows & Output Inspection

| Tool / Workflow | Input Fixture | Verified Output |
| --- | --- | --- |
| **Compress to 100 KB (Mobile `390×844`)** | `texture-original.jpg` | `texture-original.jpg`, `99,526 B`, valid JPEG (`<= 100,000 B`) |
| **Compress to 200 KB** | `texture-original.jpg` | `texture-original.jpg`, `193,521 B`, valid JPEG (`<= 200,000 B`) |
| **Compress JPG** | `texture-original.jpg` | `texture-original.jpg`, `364,336 B`, valid JPEG |
| **Compress PNG** | `texture.png` | `texture.jpg`, `1,031,063 B`, valid JPEG |
| **PNG to JPG** | `transparent.png` | `transparent.jpg`, `22,310 B`, valid JPEG |
| **JPG to PNG** | `texture-original.jpg` | `texture-original.png`, `2,486,705 B`, valid PNG (`1200×800`) |
| **PNG to WebP** | `transparent.png` | `transparent.webp`, `8,554 B`, valid `RIFF/WEBP` |
| **WebP to JPG** | Real produced WebP (`8,554 B`) | `sample.jpg`, `22,027 B`, valid JPEG |
| **HEIC to JPG (Genuine HEIC)** | `/tmp/test-graphic.heic` (`9.0 KB`) | `test-graphic.jpg`, `24,239 B`, valid JPEG (`ffd8`...`ffd9`) under live CSP |
| **Resize** | `graphic.png` | `graphic.png`, `11,570 B`, valid PNG (`400×400`) |
| **Crop (1:1)** | `graphic.png` (`1200×800`) | `graphic.png`, `31,624 B`, valid PNG (`800×800`) |
| **Rotate 90° + Flip** | `graphic.png` (`1200×800`) | `graphic.png`, `41,780 B`, valid PNG (`800×1200`) |
| **Remove Metadata** | JPEG with injected `Exif` APP1 segment | `exif.jpg`, `631,169 B`, valid JPEG, `Exif` header stripped |
| **Image to Base64** | `graphic.png` | Valid `data:image/png;base64,...` (`50,922` chars) |
| **Favicon Generator** | `graphic.png` | `favicon.ico` (`562 B`, ICO header `00000100`) & `apple-touch-icon.png` (`180×180` PNG) |
| **Invalid File Rejection** | Non-image text labeled `fake.jpg` | Rejected cleanly: `"That file type isn’t supported. Please choose a JPG, PNG, or WebP image."` |
| **Oversized File Rejection** | `21 MiB` JPEG payload | Rejected cleanly: `"That image is larger than 20 MB. Please choose a smaller file."` |
| **Responsive Layout** | `320px`, `390px`, `768px`, `1440px` | `0` horizontal overflow on all tested widths |

### Network, Privacy, & Console Audit

- **Cloudflare RUM Script Removal Verified:** `curl` with Chrome User-Agent found `0` references to `cloudflareinsights`, and Playwright confirmed `0` requests to `static.cloudflareinsights.com`.
- **Console / Page Errors:** `0` (`errors: []` across all mobile and desktop tool workflows).
- **Third-Party Requests / Uploads:** `0` (`thirdParty: []`).

### Live Laboratory Performance (Playwright Mobile `390×844` — Not Field CrUX)

| Route | FCP | LCP | CLS | Total Load | Scripts / Decoded JS |
| --- | --- | --- | --- | --- | --- |
| `/` | `788 ms` | `788 ms` | `0` | `3,494 ms` | `13` / `478,644 B` |
| `/compress-to-100kb` | `220 ms` | `220 ms` | `0` | `1,844 ms` | `13` / `248,692 B` |
| `/heic-to-jpg` | `276 ms` | `276 ms` | `0` | `1,784 ms` | `13` / `263,719 B` |
| `/guides/compress-image-to-100kb` | `272 ms` | `272 ms` | `0` | `2,141 ms` | `13` / `252,540 B` |

---

## 6. Build Env Vars, Analytics, & AdSense Verification Status

- **Production Build Env (`.env.production`)**:
  - `NEXT_PUBLIC_SITE_URL=https://imagereshaper.com`
  - `NEXT_PUBLIC_CONTACT_EMAIL=hello@imagereshaper.com`
  - `NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-1666138461833732`
  - `NEXT_PUBLIC_ADSENSE_VERIFICATION_ENABLED=true`
  - `NEXT_PUBLIC_ADS_ENABLED=false`
  - `NEXT_PUBLIC_ADS_APPROVED=false`
  - `NEXT_PUBLIC_ANALYTICS_ENABLED=true`
  - `NEXT_PUBLIC_ANALYTICS_PROVIDER=ga4`
  - `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-G9PFRHTLWW`
  - `NEXT_PUBLIC_CONSENT_CONFIGURED=false`
  - `NEXT_PUBLIC_CMP_SCRIPT_URL=` (empty)
- **Analytics Status:** Live HTML sets Consent Mode v2 defaults (`analytics_storage:'denied'`, `ads_data_redaction=true`). With `NEXT_PUBLIC_CONSENT_CONFIGURED=false` and empty `NEXT_PUBLIC_CMP_SCRIPT_URL`, `features.analytics.enabled` is `false`, `GoogleTag` and `ConsentManager` are not rendered, `0` GA4 requests fire (`NoopProvider` active), and GA4 stays inactive until valid consent management is configured.
- **AdSense Readiness:** `<meta name="google-adsense-account" content="ca-pub-1666138461833732">` is present on all 45 sitemap routes, `/ads.txt` returns `HTTP/2 200` (`content-type: text/plain; charset=utf-8`) with `google.com, pub-1666138461833732, DIRECT, f08c47fec0942fa0`, and `0` ad scripts (`adsbygoogle.js`) load.

---

## 7. Hosting Plan & Expected Recurring Costs

- **Current Plan:** Cloudflare Workers **Free** plan (`subscriptions: []`), `Zone: Free Website`.
- **Execution Architecture:** Pure static asset Worker (`has_assets: true`, `has_modules: false`). Zero dynamic Worker script invocations, zero KV/R2/D1 storage, zero server CPU billing.
- **Monthly Hosting Cost:** **`$0.00/month`** (annual domain registration renewal billed separately).

---

## 8. Rollback Instructions

Vercel project `image-tools1` and verified rollback deployment `dpl_FYXEAJVMwmGicykmE2NguTN8ADiH` remain intact:

1. In **Cloudflare Dashboard -> DNS -> Records**, revert the apex `A`/`CNAME` and `www` `CNAME` records to point back to Vercel (`216.198.79.1` / `64.29.17.1` and `1bc9dd0cc6392fff.vercel-dns-017.com.`) — or re-attach `imagereshaper.com` to Vercel `image-tools1` and detach the custom domain from the `imagereshaper` Cloudflare Worker.
2. Preserve all `MX`, SPF (`v=spf1 include:_spf.mx.cloudflare.net ~all`), and Google verification `TXT` records during any DNS change.
3. Re-enable Git deployments in Vercel (`vercel git connect`) only if rolling back permanently.

---

## 9. Remaining Blockers & Non-Blocking Next Steps

- **Remaining Blockers:** None for Cloudflare production hosting, dependency installation, automated deployment, DNS/HTTPS routing, or AdSense verification.
- **Consent & GA4 Activation (Not an AdSense review blocker):** When ready to measure GA4 traffic or serve ads in EEA/UK/CH after AdSense approval, publish a Google Funding Choices CMP script URL, configure `NEXT_PUBLIC_CONSENT_CONFIGURED=true` and `NEXT_PUBLIC_CMP_SCRIPT_URL`, and verify post-consent GA4 event dispatch.
- **AdSense Review:** Site verification (`ca-pub-1666138461833732` meta tag and `/ads.txt`) and disabled ads (`NEXT_PUBLIC_ADS_ENABLED=false`) are ready for manual review submission by the site owner.
