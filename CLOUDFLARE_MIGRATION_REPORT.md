# Cloudflare Migration Report — ImageReshaper

**Date:** 16 December 2026  
**Migration Branch:** `migrate-cloudflare-workers` *(leaving `main` and Vercel production untouched)*  
**Final Classification:** **`READY FOR CLOUDFLARE CUTOVER`**

---

## 1. Selected Hosting Architecture & Rationale

- **Selected Architecture:** **Cloudflare Workers with Static Assets** (`output: "export"` + `images: { unoptimized: true }`, pure static asset serving via `wrangler.jsonc` with **no `main` Worker script**).
- **Rationale:**
  - **Preference #1 satisfied:** ImageReshaper performs all image decoding, Canvas rendering, HEIC decoding (`heic-to`), compression, cropping, and Base64/favicon generation entirely inside the user's browser.
  - **Zero server dependency:** The repository contains zero API routes, zero middleware, zero server actions, and zero dynamic SSR calls (`cookies()`, `headers()`, runtime `searchParams`).
  - **Zero recurring cost & zero Worker invocations:** Unlike OpenNext (which runs every request through a Worker invocation and 10 ms Free CPU cap), Workers with Static Assets serves HTML, RSC `.txt` payloads, CSS, JS, images, `sitemap.xml`, `robots.txt`, `ads.txt`, `_redirects`, and `_headers` directly from Cloudflare's edge asset layer at **$0 / unlimited requests**.

---

## 2. Phase 1 Compatibility Assessment

| Surface | Assessment | Notes |
| --- | --- | --- |
| Server Components & SSG | **Compatible** | All 45 sitemap routes + `404.html` + metadata routes prerender cleanly at build time (`○ Static` / `● SSG`). |
| Metadata Routes | **Compatible (`force-static`)** | Added `export const dynamic = "force-static"` to `app/robots.ts`, `app/sitemap.ts`, `app/icon.tsx`, `app/opengraph-image.tsx`, `app/twitter-image.tsx`. |
| API Routes / Middleware / Server Actions | **None present** | Not used anywhere in the repository. |
| Image Optimization (`next/image`) | **Compatible** | Set `images: { unoptimized: true }` in `next.config.ts`. |
| Security Headers & `/ads.txt` | **Compatible (`public/_headers`)** | Ported CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `/_next/static/*` cache, and `/ads.txt` `Content-Type: text/plain; charset=utf-8` to `public/_headers`. |
| Path Redirects (9 aliases) | **Compatible (`public/_redirects`)** | Ported all 9 `301` path redirects (`/compress-image`, `/resize-image`, etc.) to `public/_redirects`. |
| Host & HTTPS Redirects (`www` / `http`) | **Handled at Zone Edge** | Handled via Cloudflare Bulk Redirects (`www` → apex `301`) + Cloudflare Always Use HTTPS (`http://` → `https://`) at cutover (zero Worker invocations). |
| Environment Variables | **Compatible** | Build-time `NEXT_PUBLIC_*` variables compiled via `.env.production` (plus optional Cloudflare Build env vars). `NEXT_PUBLIC_ADS_ENABLED=false`, `NEXT_PUBLIC_ADS_APPROVED=false`, `NEXT_PUBLIC_CONSENT_CONFIGURED=false` preserved. |
| HEIC (`heic-to`) WASM & Web Worker | **Compatible** | `heic-to` bundles WASM inside an on-demand `2.9 MB` JS chunk creating a `Blob` Web Worker; works under the exported CSP (`blob:` + `'wasm-unsafe-eval'` + `worker-src 'self' blob:`) without extra MIME config. |
| Consent, GA4 & AdSense Verification | **Compatible** | `<meta name="google-adsense-account" content="ca-pub-1666138461833732">` and `public/ads.txt` preserved; GA4 (`G-G9PFRHTLWW`) remains consent-gated until CMP is configured; ads remain disabled. |

---

## 3. Preserved Baseline & Files Changed

### Preserved Vercel & DNS Baseline
- **Vercel Production Commit (`main`):** `1fae61445ab14091c3f29b135613b650d3c787ea`
- **Vercel Deployment ID (Rollback Target):** `dpl_FYXEAJVMwmGicykmE2NguTN8ADiH` (`https://image-tools1-5vlc6dz64-workon1s-projects.vercel.app`) — Vercel project `image-tools1` preserved untouched.
- **Live DNS Observed (`imagereshaper.com`):**
  - `NS`: `dee.ns.cloudflare.com.`, `justin.ns.cloudflare.com.`
  - `A` (Apex): `216.198.79.1`, `64.29.17.1`
  - `CNAME` (`www`): `1bc9dd0cc6392fff.vercel-dns-017.com.`
  - `MX`: `33 route1.mx.cloudflare.net.`, `59 route2.mx.cloudflare.net.`, `59 route3.mx.cloudflare.net.`
  - `TXT` (`@`): `"google-site-verification: google3f144776359defe9.html"`, `"google-site-verification: googleb05871e05fbec397.html"`, `"google-site-verification=JTgdI-LbS6jQ5HP7-Q_TMUYfn1oiscm4r-asFZoT81A"`, `"v=spf1 include:_spf.mx.cloudflare.net ~all"`

### Files Added / Modified on `migrate-cloudflare-workers`
- [`next.config.ts`](next.config.ts) — switched to `output: "export"` and `images: { unoptimized: true }`
- [`app/robots.ts`](app/robots.ts), [`app/sitemap.ts`](app/sitemap.ts), [`app/icon.tsx`](app/icon.tsx), [`app/opengraph-image.tsx`](app/opengraph-image.tsx), [`app/twitter-image.tsx`](app/twitter-image.tsx) — added `export const dynamic = "force-static"`
- [`public/_headers`](public/_headers) & [`public/_redirects`](public/_redirects) — edge headers and 301 path redirects
- [`wrangler.jsonc`](wrangler.jsonc) & [`scripts/prepare-cf-preview.mjs`](scripts/prepare-cf-preview.mjs) — production static config (`workers_dev: false`, `preview_urls: false`) + isolated `preview` environment (`X-Robots-Tag: noindex, nofollow`)
- [`package.json`](package.json), [`package-lock.json`](package-lock.json), [`.gitignore`](.gitignore), [`eslint.config.mjs`](eslint.config.mjs) — added `wrangler` devDependency, helper scripts, and ignores for `out-preview/` and `.wrangler/`
- **Pre-existing bug fixed during Phase 5 parity testing:** [`tools/imageToBase64/ImageToBase64Tool.tsx`](tools/imageToBase64/ImageToBase64Tool.tsx) compared `encoded.key` (`file.name-file.size`) against UUID `activeImage.id`, leaving Base64 output blank; fixed to use `activeImage.id` with regression test [`lib/__tests__/imageToBase64.test.tsx`](lib/__tests__/imageToBase64.test.tsx).

---

## 4. Cloudflare Preview Deployment & Parity Test Results

- **Preview URL:** `https://imagereshaper-preview.image-tools.workers.dev` *(protected with `X-Robots-Tag: noindex, nofollow`)*
- **Preview Version ID:** `f65ccf5b-7719-404a-9a13-9d323ff75785`
- **Build & Static Checks:**
  - `npm run verify`: ESLint clean, TypeScript clean, **15 test files / 70 tests passed**
  - `npm run security`: **`0 vulnerabilities`** in production dependencies
  - `npm run build -- --webpack`: compiled all 53 static routes into `./out` (`342` regular files, `20 MB` total, `2.9 MB` max file)
- **Live Cloudflare Preview Parity Suite (`Chrome 159`, Mobile `390×844` & Desktop `1440×900`):**
  - **45 / 45** sitemap routes returned `200`, production canonicals (`https://imagereshaper.com/...`), `X-Robots-Tag: noindex, nofollow`, security headers, `<meta name="google-adsense-account" content="ca-pub-1666138461833732">`, and `0` ad scripts.
  - **9 / 9** path redirects returned `301` to exact target paths.
  - `/robots.txt` (`200`), `/ads.txt` (`200`, `text/plain; charset=utf-8`), and `/nonexistent-cf-audit-404` (`404`, `noindex`, no homepage canonical) verified.
  - **All tool outputs & downloads verified:**
    - JPG compression (`/compress-jpg`): `364,336 B` (`ffd8`)
    - PNG compression (`/compress-png`): `1,031,063 B` (`texture.jpg` from `2,457,363 B` PNG)
    - WebP conversion (`/png-to-webp`): `8,554 B` (`RIFF/WEBP`)
    - HEIC dynamic worker (`/heic-to-jpg`): dynamic `heic-to` chunk & `Blob` WASM worker loaded and executed under live Cloudflare CSP with zero CSP/console errors
    - Resize (`/image-resizer`): `11,570 B`, exact `400 × 400` PNG
    - Crop (`/image-cropper`, 1:1): `31,624 B`, exact `800 × 800` PNG
    - Rotate & flip (`/image-rotate`, 90° + H flip): `41,780 B`, exact `800 × 1200` PNG
    - Target compression: `99,526 B` (`<= 100 KB`), `193,521 B` (`<= 200 KB`)
    - Metadata removal (`/remove-image-metadata`): `631,169 B`, `Exif` header confirmed removed
    - Base64 (`/image-to-base64`): `50,922`-char `data:image/png;base64,...` output
    - Favicon (`/favicon-generator`): `favicon.ico` (`562 B`, `00000100`) and `apple-touch-icon.png` (`180 × 180`)
  - `0` console errors, `0` page errors, `0` third-party requests, and `0` horizontal overflow across `320 / 390 / 768 / 1440 px`.

---

## 5. Performance Comparison (Headless Chrome `390×844` Lab Measurements)

| Route | Cloudflare Preview FCP / LCP | Cloudflare Preview CLS | Vercel Prod FCP / LCP | Vercel Prod CLS |
| --- | --- | --- | --- | --- |
| `/` | `1260 ms / 1260 ms` *(cold first hit)* | `0.0006` | `292 ms / 292 ms` | `0` |
| `/compress-to-100kb` | `252 ms / 252 ms` | `0` | `72 ms / 72 ms` | `0` |
| `/heic-to-jpg` | `240 ms / 240 ms` | `0` | `68 ms / 68 ms` | `0` |
| `/guides/compress-image-to-100kb` | `220 ms / 220 ms` | `0` | `92 ms / 92 ms` | `0` |

*Note:* Initial `/` load on `workers.dev` incurred cold TLS/edge setup; subsequent routes measured `220–252 ms` FCP/LCP and `245–263 KB` decoded JS (`0` horizontal overflow). Real-user field Core Web Vitals (`INP`, mobile-network `LCP`) remain unavailable until production cutover traffic accumulates.

---

## 6. Cost Analysis & Free-Tier Limits

### Resource Consumption
- **Static asset requests:** Unlimited & **$0** on Cloudflare Workers Free & Paid plans.
- **Dynamic Worker invocations:** **0 per pageview** (pure static asset configuration; Free quota is 100,000 Worker invocations/day).
- **CPU usage:** **0 ms** server CPU (100% browser processing).
- **Asset count & size:** `342` regular files (`438` entries counted by Wrangler) vs **20,000 files** Free limit; largest file `2.9 MB` (`heic-to` chunk) vs **25 MiB** Free file limit; total `20 MB` (`$0` asset storage).
- **Required paid services:** **None ($0/month)**.

### Projected Monthly Hosting Costs
*(Assumptions: ~15 asset requests on uncached initial pageview or ~2–3 on cached visits; 0 Worker invocations; standard Cloudflare Free DNS + Universal SSL + Free Bulk Redirects.)*

| Monthly Pageviews | Est. Asset Requests / Mo | Worker Invocations | Expected Cloudflare Cost |
| --- | --- | --- | --- |
| **10,000** | ~150,000 | 0 | **$0 / month** |
| **100,000** | ~1,500,000 | 0 | **$0 / month** |
| **500,000** | ~7,500,000 | 0 | **$0 / month** |
| **1,000,000** | ~15,000,000 | 0 | **$0 / month** |

**Free-tier limitations to monitor:** 20,000 asset files per version, 25 MiB max single asset size, 100 header rules / 2,100 redirect rules, and 100,000 daily Worker invocations if a future feature ever adds a Worker handler.

---

## 7. Production Cutover Plan (Pending Owner Approval — DNS Not Changed Yet)

### Records to Preserve Untouched
- `NS`: `dee.ns.cloudflare.com.`, `justin.ns.cloudflare.com.`
- `MX`: `route1.mx.cloudflare.net.`, `route2.mx.cloudflare.net.`, `route3.mx.cloudflare.net.`
- `TXT`: All 3 `google-site-verification` records and `"v=spf1 include:_spf.mx.cloudflare.net ~all"`
- All existing Cloudflare Email Routing / DKIM / DMARC records

### Cutover Steps (Run Only After Explicit Owner Approval)
1. Deploy production static Worker from `migrate-cloudflare-workers` (or merge to `main` first):
   `npx wrangler deploy` *(uses default `imagereshaper` target in `wrangler.jsonc`: `directory: "./out"`, `workers_dev: false`, `preview_urls: false`, **no** `X-Robots-Tag: noindex`).*
2. In **Cloudflare Dashboard → Workers & Pages → `imagereshaper` → Settings → Domains & Routes → Add Custom Domain**: add `imagereshaper.com` (replaces Vercel `A` records `216.198.79.1` / `64.29.17.1` with Cloudflare Workers custom domain routing).
3. Configure `www.imagereshaper.com` → `https://imagereshaper.com` `301`:
   - Update DNS `www` from `CNAME 1bc9dd0cc6392fff.vercel-dns-017.com` to **Proxied `A` `192.0.2.1`**.
   - In **Account Home → Bulk Redirects**: create a list redirecting `www.imagereshaper.com` → `https://imagereshaper.com` (`301`, enable **Preserve query string**, **Subpath matching**, **Preserve path suffix**) and activate the rule.
   - Verify **SSL/TLS → Edge Certificates → Always Use HTTPS** is enabled (`http://` → `https://`).
4. Run live parity smoke tests against `https://imagereshaper.com` (confirming `server: cloudflare` and **absence** of `X-Robots-Tag: noindex`).

### Rollback Procedure (Restore Vercel)
1. In **Cloudflare Dashboard**, detach custom domain `imagereshaper.com` from Worker `imagereshaper`.
2. Restore DNS records in **DNS → Records**:
   - Apex `@` `A`: `216.198.79.1` and `64.29.17.1`
   - `www` `CNAME`: `1bc9dd0cc6392fff.vercel-dns-017.com.`
   - Disable the `www` Bulk Redirect rule.
3. Verify `https://imagereshaper.com` serves Vercel (`dpl_FYXEAJVMwmGicykmE2NguTN8ADiH`, `1fae614`).

---

## 8. Outstanding Items

- **Cutover & DNS:** Intentionally paused pending explicit owner approval.
- **Physical HEIC file test:** Live preview verified that the `heic-to` JS chunk + `Blob` WASM worker loads and executes under Cloudflare's CSP without errors using a synthetic ISO-BMFF `ftyp/heic` probe; decoding a real iPhone camera `.heic` photo on physical iOS/macOS should still be spot-checked after cutover.
- **AdSense & Search Console:** Unchanged and not re-submitted; continue pending owner account checks (`PRODUCTION_DEPLOYMENT_REPORT.md`).
