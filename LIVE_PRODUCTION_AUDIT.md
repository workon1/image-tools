# Live Production Audit

**Target:** `https://imagereshaper.com`  
**Inspection date:** 16 December 2026 (UTC 06:46–06:49)

## 1. Git & Deployment State

| Artifact | Observed Value |
| --- | --- |
| Local Git commit (before edits) | `14f2c3c354f230d54ea4b6f701f9634d461e1a39` ("Improve image workflows, guides, mobile UX and consent safety") |
| Remote `origin/main` (`https://github.com/workon1/image-tools.git`) | `14f2c3c354f230d54ea4b6f701f9634d461e1a39` |
| Pre-existing uncommitted files in workspace | `AGENTS.md`, `README.md`, `package.json`, `scripts/verify-production.cjs`, untracked `docs/DEVELOPMENT.md` (24 Nov 2026 handoff) |
| Live host / CDN | Vercel (`server: Vercel`, `x-vercel-cache: HIT`, `x-nextjs-prerender: 1`) |
| Live cache age on `/` | `age: 2412506` seconds (~27.9 days prior to 16 Dec 2026, ~18 Nov 2026 build) |
| Live vs pre-edit repo | Live `sitemap.xml` matches all 42 routes of `14f2c3c`; `google-adsense-account` meta tag and `ConsentMode` inline script match `14f2c3c`. Current local remediation edits are **not yet deployed**. |

## 2. HTTPS, Redirects & Special Resources

| URL | Status | Target / Observed Response |
| --- | --- | --- |
| `http://imagereshaper.com/` | `308` | `https://imagereshaper.com/` |
| `https://www.imagereshaper.com/` | `301` | `https://imagereshaper.com/` |
| `https://image-tools1.vercel.app/` | `301` | `https://imagereshaper.com/` |
| `https://imagereshaper.com/compress-image` | `301` | `/image-compressor` |
| `https://imagereshaper.com/convert-image` | `301` | `/image-converter` |
| `https://imagereshaper.com/robots.txt` | `200` | `User-Agent: *`, `Allow: /`, `Host: https://imagereshaper.com`, `Sitemap: https://imagereshaper.com/sitemap.xml` |
| `https://imagereshaper.com/sitemap.xml` | `200` | Valid XML, 42 canonical `https://imagereshaper.com/...` URLs |
| `https://imagereshaper.com/ads.txt` | `200` | `text/plain; charset=utf-8`, `google.com, pub-1666138461833732, DIRECT, f08c47fec0942fa0` |
| `https://imagereshaper.com/nonexistent-audit-404` | `404` | Returns `noindex`, `noindex, follow`; **defect observed:** also emitted `<link rel="canonical" href="https://imagereshaper.com"/>` inherited from root layout (fixed locally). |

## 3. Security Headers (Observed on Live)

- `strict-transport-security: max-age=63072000; includeSubDomains; preload`
- `x-content-type-options: nosniff`
- `x-frame-options: DENY`
- `referrer-policy: strict-origin-when-cross-origin`
- `permissions-policy: microphone=(), geolocation=(), payment=(), usb=()`
- `content-security-policy`: Restricts `default-src 'self'`, `font-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, with worker/script/connect/frame allowances for `blob:`, HEIC WASM, Google Analytics, Funding Choices, and AdSense hosts.

## 4. Indexability, Raw HTML & Links Across Live Sitemap

All 42 live sitemap URLs were fetched and parsed:
- **HTTP status:** 42 / 42 returned `200`.
- **Meta robots:** 42 / 42 emitted `index, follow`; no unexpected `X-Robots-Tag` headers.
- **Canonical tags:** 42 / 42 matched their own `https://imagereshaper.com` URL.
- **H1 count:** 42 / 42 had exactly one `<h1>`.
- **AdSense verification meta:** 42 / 42 included `<meta name="google-adsense-account" content="ca-pub-1666138461833732">`.
- **Ad-serving scripts:** `0` (`adsbygoogle.js` and `gtag.js` not loaded while disabled).
- **Broken internal links:** `0` across all crawled links.
- **Staging URLs (`localhost`, `vercel.app`):** `0` in HTML bodies.
- **Content without JavaScript:** Raw HTML on `/` contained ~1,446 words, guides contained ~436–884 raw words, and tool pages contained ~436–1,271 raw words (including shared header/footer chrome; `/contact` had only ~120 raw words / ~89–99 rendered words).

## 5. Crawler Accessibility Check

Tested identical paths (`/`, `/compress-to-100kb`, `/guides/compress-image-to-100kb`, `/ads.txt`, `/robots.txt`) with `Googlebot`, `Mediapartners-Google`, and `Google-Display-Ads-Bot`:
- Every crawler received HTTP `200` with identical byte sizes (`87537`, `42695`, `42977`, `59`, `103` bytes) and no blocking headers.
- No user-agent cloaking exists.

## 6. Headless Chrome Live Rendering & Mobile Check

Tested `https://imagereshaper.com` in Chromium (`390×844` mobile and `1440×900` desktop) across `/`, `/compress-to-100kb`, `/guides/compress-image-to-100kb`, `/about`, `/contact`:
- **Horizontal overflow:** `false` on all 5 routes at both `390px` and `1440px`.
- **Console / JS errors:** `0` across all tested loads.
- **Third-party scripts loaded:** `0`.
- **Mobile uploader visibility:** `true` on `/` and `/compress-to-100kb`.
- **DNS MX check for `hello@imagereshaper.com`:** `route1.mx.cloudflare.net.`, `route2.mx.cloudflare.net.`, `route3.mx.cloudflare.net.` present (actual inbox delivery requires manual owner test).
