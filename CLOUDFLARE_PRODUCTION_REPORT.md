# ImageReshaper — Cloudflare Production Cutover Report

**Date:** 2026-12-16  
**Final Production URL:** https://imagereshaper.com  
**Cloudflare Preview URL:** https://imagereshaper-preview.image-tools.workers.dev  

---

## Summary Classification

- **PRODUCTION:** BLOCKED — HTTPS apex (`https://imagereshaper.com`), `www` permanent redirects, and all client-side image workflows work cleanly on Cloudflare Workers Static Assets, but three configuration items require owner dashboard action: (1) unencrypted `http://imagereshaper.com` currently returns `HTTP 200` instead of redirecting to `https://` (**Always Use HTTPS** is off), (2) Cloudflare's edge proxy injects `static.cloudflareinsights.com/beacon.min.js` into browser HTML responses where it is blocked by the site CSP, logging console errors, and (3) automated deployment on push to `main` awaits connecting Cloudflare Workers Builds or adding `.github/workflows/deploy-cloudflare.yml` + `CLOUDFLARE_API_TOKEN`.
- **HOSTING:** FREE STATIC (`imagereshaper` Workers Static Assets, `has_assets: true`, `has_modules: false`, `subscriptions: []`).
- **SEO:** VERIFIED — All 45 sitemap URLs return `HTTP 200` with unique titles/descriptions, self-referencing HTTPS canonicals, single H1 headings, `index, follow` meta robots, valid JSON-LD, intact `robots.txt`, working 9/9 `_redirects` aliases, `HTTP 404` + `noindex` (no canonical) on unknown URLs, and `X-Robots-Tag: noindex, nofollow` isolated to the preview Worker. (Enabling **Always Use HTTPS** closes the remaining HTTP→HTTPS apex canonicalization gap.)
- **ADSENSE:** VERIFICATION READY — Ownership meta tag `ca-pub-1666138461833732` is present on all 45 sitemap routes, `/ads.txt` serves `google.com, pub-1666138461833732, DIRECT, f08c47fec0942fa0`, and `0` ad scripts load (`NEXT_PUBLIC_ADS_ENABLED=false`, `NEXT_PUBLIC_ADS_APPROVED=false`). Review not requested.

---

## 1. Deployment & Git State

| Item | Value |
| --- | --- |
| **Cloudflare Account ID** | `4e06dc35eff84e26079fd5430563fa41` |
| **Cloudflare Zone ID** | `f45eed376d9f9c77c5026f21db8f4b8a` (`Free Website`) |
| **Production Worker** | `imagereshaper` — Version ID `fb325c8b-cd53-4f42-988e-cfe7004400e5` (`has_assets: true`, `has_modules: false`) |
| **Preview Worker** | `imagereshaper-preview` — Version ID `f65ccf5b-7719-404a-9a13-9d323ff75785` (`X-Robots-Tag: noindex, nofollow`) |
| **Deployed Static Export Commit** | `5286c16c5c2e9342fd844917d5350b8efc7485fc` (`migrate-cloudflare-workers`) |
| **Migration Branch Preserved** | `migrate-cloudflare-workers` (`4901e32`) |
| **Production Branch (`main`)** | Merged at `f45cb5d` (`origin/main`) before this report commit |
| **Vercel Rollback Target** | Project `image-tools1`, deployment `dpl_FYXEAJVMwmGicykmE2NguTN8ADiH` (`https://image-tools1-5vlc6dz64-workon1s-projects.vercel.app`) |
| **Automated Deployment Status** | Vercel Git auto-deploy disconnected (`vercel git disconnect --project image-tools1 --confirm-name image-tools1`). Ready-to-enable workflow template committed at `docs/github-actions-deploy-cloudflare.yml` because the local `gh` OAuth token lacks `workflow` scope and the Wrangler OAuth token lacks Cloudflare Builds API permissions (`403 Forbidden`). |

---

## 2. DNS, SSL, & Redirect Verification

Checked via `dig`, `curl`, and Cloudflare API (`workers/domains/records`):

| Check | Result |
| --- | --- |
| **Custom Domain Binding** | `workers/domains/records` confirms `imagereshaper.com` -> service `imagereshaper` (`environment: production`, `cert_id: aaee939c-919f-4f32-9924-369e2ebd6603`, `enabled: true`) |
| **Nameservers (`NS`)** | `dee.ns.cloudflare.com.`, `justin.ns.cloudflare.com.` |
| **Apex (`A` / `AAAA`)** | Cloudflare proxy edges (`104.21.47.245`, `172.67.174.144`; `2606:4700:3030::6815:2ff5`, `2606:4700:3033::ac43:ae90`) |
| **`www` (`A` / `AAAA`)** | Cloudflare proxy edges (`172.67.174.144`, `104.21.47.245`; `2606:4700:3030::6815:2ff5`, `2606:4700:3033::ac43:ae90`) |
| **`https://imagereshaper.com/`** | `HTTP/2 200`, `server: cloudflare`, `strict-transport-security: max-age=63072000; includeSubDomains; preload`, `x-content-type-options: nosniff`, `x-frame-options: DENY`, `referrer-policy: strict-origin-when-cross-origin`, no `x-robots-tag` |
| **`https://www.imagereshaper.com/compress-to-100kb?q=1`** | `HTTP/2 301` -> `https://imagereshaper.com/compress-to-100kb?q=1` (preserves path & query) |
| **`http://www.imagereshaper.com/compress-to-100kb?q=1`** | `HTTP/1.1 301` -> `https://imagereshaper.com/compress-to-100kb?q=1` (preserves path & query) |
| **`http://imagereshaper.com/` & `?q=1`** | **ISSUE FOUND:** Returns `HTTP/1.1 200 OK` instead of redirecting to `https://` (**Always Use HTTPS** disabled in Cloudflare SSL/TLS -> Edge Certificates) |
| **`https://image-tools1.vercel.app/`** | `301` -> `https://imagereshaper.com/` |
| **9 Tool Aliases (`_redirects`)** | All 9 routes (`/compress-image`, `/convert-image`, `/resize-image`, `/crop-image`, `/rotate-image`, `/flip-image`, `/optimize-image`, `/compress-image-to-100kb`, `/compress-image-to-200kb`) return `HTTP/2 301` and preserve `?src=test` |

### Email & Ownership DNS Preservation

- **`MX`:** `33 route1.mx.cloudflare.net.`, `59 route2.mx.cloudflare.net.`, `59 route3.mx.cloudflare.net.` (intact)
- **`TXT` (SPF):** `"v=spf1 include:_spf.mx.cloudflare.net ~all"` (intact)
- **`TXT` (Google Search Console Verification):** All 3 records preserved (`google-site-verification: google3f144776359defe9.html`, `google-site-verification: googleb05871e05fbec397.html`, `google-site-verification=JTgdI-LbS6jQ5HP7-Q_TMUYfn1oiscm4r-asFZoT81A`)
- **`_dmarc`:** Empty via `dig` (matches pre-cutover baseline)

---

## 3. Repository & Security Checks

- **`npm run verify`**: Passed — ESLint clean, `tsc --noEmit` clean, Vitest `15/15` test files (`70/70` tests passed).
- **`npm run security`**: Passed — `npm audit --omit=dev` reported `0 vulnerabilities`.

---

## 4. Live SEO, Crawlers, & Route Verification

Tested directly against `https://imagereshaper.com`:

- **Sitemap (`/sitemap.xml`)**: `45/45` URLs returned `HTTP 200`, exact canonical match (`https://imagereshaper.com/...`), `meta[name="robots"] = index, follow`, `0` `noindex` headers/tags, `45/45` unique `<title>` tags, `45/45` unique `<meta name="description">` tags, single `<h1>` per page.
- **Structured Data (JSON-LD)**: Parsed cleanly on `/` (`3` blocks), `/compress-to-100kb` (`4`), `/heic-to-jpg` (`4`), `/guides/compress-image-to-100kb` (`4`), `/about` (`2`), `/contact` (`2`).
- **Links & Staging Hygiene**: `0` broken internal links; `0` staging (`vercel.app` / `localhost`) references.
- **Crawler User-Agents (`Googlebot`, `Mediapartners-Google`, `Google-Display-Ads-Bot`)**: All returned `HTTP 200` with full SSR HTML (`88,371 B` on `/`) and zero `X-Robots-Tag: noindex` across `/`, `/compress-to-100kb`, `/guides/compress-image-to-100kb`, `/ads.txt`, and `/robots.txt`.
- **404 Page (`/nonexistent-cf-cutover-404`)**: Returned `HTTP/2 404`, `<title>Page not found · Image Reshaper</title>`, `<meta name="robots" content="noindex, follow"/>`, and no `<link rel="canonical">`.
- **Preview Isolation (`https://imagereshaper-preview.image-tools.workers.dev/`)**: Confirmed `x-robots-tag: noindex, nofollow`.

---

## 5. Live Browser Functional Regression & Performance

Executed in headless Chrome (`1440×900` desktop and `390×844` mobile) on `https://imagereshaper.com`:

### Verified Tool Workflows & Output Inspection

| Tool / Workflow | Input Fixture | Verified Output |
| --- | --- | --- |
| **Compress to 100 KB (Mobile `390×844`)** | `texture-original.jpg` | `texture-original.jpg`, `99,526 B`, valid JPEG (`<= 100,000 B`) |
| **Compress to 200 KB** | `texture-original.jpg` | `texture-original.jpg`, `193,521 B`, valid JPEG (`<= 200,000 B`) |
| **Compress JPG** | `texture-original.jpg` | `texture-original.jpg`, `364,336 B`, valid JPEG |
| **Compress PNG** | `texture.png` | `texture.jpg`, `1,031,063 B`, valid JPEG (per PNG->JPG/WebP lossless-alternative design) |
| **PNG to JPG** | `transparent.png` | `transparent.jpg`, `22,310 B`, valid JPEG |
| **JPG to PNG** | `texture-original.jpg` | `texture-original.png`, `2,486,705 B`, valid PNG (`1200×800`) |
| **PNG to WebP** | `transparent.png` | `transparent.webp`, `8,554 B`, valid `RIFF/WEBP` |
| **WebP to JPG** | Real produced WebP (`8,554 B`) | `sample.jpg`, `22,027 B`, valid JPEG |
| **HEIC to JPG (Genuine HEIC)** | `/tmp/test-graphic.heic` (`ISO Media, HEIF Image HEVC Main`, `9.0 KB`) | `test-graphic.jpg`, `24,239 B`, valid JPEG (`ffd8`...`ffd9`) under live CSP |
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

- **Third-Party Image Uploads:** `0` — all image bytes stay in-browser.
- **Console / Page Errors:** `0` application JavaScript errors and `0` page errors. **However**, Cloudflare's edge proxy automatically injects `<script defer src="https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092">` on browser HTML requests (`Accept: text/html` + Chrome UA), which is blocked by `public/_headers` `Content-Security-Policy` (`script-src`), producing `static.cloudflareinsights.com` CSP console errors on page loads.

### Live Laboratory Performance (Playwright Mobile `390×844` — Not Field CrUX)

| Route | FCP | LCP | CLS | Total Load | Scripts / Decoded JS |
| --- | --- | --- | --- | --- | --- |
| `/` | `1,108 ms` | `1,108 ms` | `0.0006` | `5,108 ms` | `13` / `515,930 B` |
| `/compress-to-100kb` | `376 ms` | `376 ms` | `0` | `3,542 ms` | `13` / `245,319 B` |
| `/heic-to-jpg` | `1,004 ms` | `1,004 ms` | `0` | `6,371 ms` | `13` / `259,365 B` |
| `/guides/compress-image-to-100kb` | `324 ms` | `324 ms` | `0` | `4,080 ms` | `13` / `259,753 B` |

---

## 6. Analytics & AdSense Verification Status

- **Google Consent Mode & GA4 (`components/ConsentMode.tsx`, `components/GoogleTag.tsx`, `lib/analytics.ts`)**:
  - Live HTML sets Consent Mode v2 defaults (`analytics_storage:'denied'`, `ads_data_redaction=true`).
  - `.env.production` currently sets `NEXT_PUBLIC_ANALYTICS_ENABLED=true`, `NEXT_PUBLIC_ANALYTICS_PROVIDER=ga4`, `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-G9PFRHTLWW`, **`NEXT_PUBLIC_CONSENT_CONFIGURED=false`**, and **`NEXT_PUBLIC_CMP_SCRIPT_URL=""`**.
  - Because `features.analytics.enabled` requires `env.consentConfigured && Boolean(env.cmpScriptUrl)`, `GoogleTag` and `ConsentManager` return `null` on live production and `lib/analytics.ts` uses `NoopProvider` (`0` GA4 network requests observed).
  - `Ga4Provider` is verified by code review to sanitize payloads and emit `window.gtag("event", ...)` once a valid Google Funding Choices CMP URL is configured, **but live post-consent GA4 event firing remains unverified on production** until `NEXT_PUBLIC_CMP_SCRIPT_URL` and `NEXT_PUBLIC_CONSENT_CONFIGURED=true` are configured.
- **AdSense Readiness**:
  - `<meta name="google-adsense-account" content="ca-pub-1666138461833732">` verified on `45/45` sitemap routes.
  - `/ads.txt` returns `HTTP/2 200`, `content-type: text/plain; charset=utf-8`, body `google.com, pub-1666138461833732, DIRECT, f08c47fec0942fa0`.
  - `0` ad scripts (`adsbygoogle.js`) loaded.

---

## 7. Hosting Plan & Expected Recurring Costs

- **Current Plan:** Cloudflare Workers **Free** plan (`subscriptions: []`), `Zone: Free Website`.
- **Execution Architecture:** Pure static asset Worker (`has_assets: true`, `has_modules: false`). Zero dynamic Worker script invocations, zero KV/R2/D1 storage, zero server CPU billing.
- **Monthly Hosting Cost:** **`$0.00/month`** (static asset requests are unlimited/free on Cloudflare Workers Free; domain registration renewal is billed separately per year).

---

## 8. Rollback Instructions

Vercel project `image-tools1` and verified rollback deployment `dpl_FYXEAJVMwmGicykmE2NguTN8ADiH` remain intact:

1. In **Cloudflare Dashboard -> DNS -> Records**, revert the apex `A`/`CNAME` and `www` `CNAME` records to point back to Vercel (`216.198.79.1` / `64.29.17.1` and `1bc9dd0cc6392fff.vercel-dns-017.com.`) — or re-attach `imagereshaper.com` to Vercel `image-tools1` and detach the custom domain from the `imagereshaper` Cloudflare Worker.
2. Preserve all `MX`, SPF (`v=spf1 include:_spf.mx.cloudflare.net ~all`), and Google verification `TXT` records during any DNS change.
3. Re-enable Git deployments in Vercel (`vercel git connect`) only if rolling back permanently.

---

## 9. Remaining Owner Actions (Blockers)

1. **Enable HTTP -> HTTPS Redirect:** In **Cloudflare Dashboard -> `imagereshaper.com` -> SSL/TLS -> Edge Certificates**, turn **Always Use HTTPS** **On**, then confirm `curl -sS -I http://imagereshaper.com/` returns `301` to `https://imagereshaper.com/`.
2. **Resolve Cloudflare Web Analytics CSP Error:** Either:
   - *(Recommended while CMP is unconfigured)* Disable Cloudflare edge RUM / Web Analytics auto-injection in **Cloudflare Dashboard -> Web Analytics -> `imagereshaper.com`** so zero analytics beacons load without consent, **OR**
   - Allow `https://static.cloudflareinsights.com` (`script-src`) and `https://cloudflareinsights.com` (`connect-src`) in `public/_headers` if you intend to use cookieless Cloudflare Web Analytics.
3. **Configure Automated Git Deployment:** Either:
   - Connect `workon1/image-tools` (`main` branch) in **Cloudflare Dashboard -> Workers & Pages -> `imagereshaper` -> Settings -> Build** (Build command: `npm run build -- --webpack`, Deploy command: `npx wrangler deploy --env=""`), **OR**
   - Copy `docs/github-actions-deploy-cloudflare.yml` to `.github/workflows/deploy-cloudflare.yml` (using a user PAT/SSH session with `workflow` permission) and add `CLOUDFLARE_API_TOKEN` (Workers Scripts:Edit) in GitHub Repository Secrets.
4. **Before AdSense / GA4 Activation:** Publish your Google Funding Choices CMP script URL, configure `NEXT_PUBLIC_CONSENT_CONFIGURED=true` and `NEXT_PUBLIC_CMP_SCRIPT_URL` in production build env vars, and verify post-consent GA4 dispatch before requesting an AdSense review.
