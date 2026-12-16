# SEO & Content Remediation Summary

**Date:** 16 December 2026

## 1. Contradictions & Inaccuracies Corrected

1. **`png-to-jpg` transparency FAQ** ([`tools/imageConverter/pairs.ts`](tools/imageConverter/pairs.ts)): Previously stated transparent pixels are always filled with white; updated to state they are filled with the background color chosen in the tool (white by default), matching `ImageConverterTool`.
2. **Favicon supported sizes** ([`content/hubs.ts`](content/hubs.ts), [`app/favicon-generator/page.tsx`](app/favicon-generator/page.tsx)): `faviconContent` previously implied 192×192 and 512×512 icons were exported by `FaviconGeneratorTool`. Clarified that the generator exports `16, 32, 48, 180` px PNGs plus `32×32 favicon.ico`, and directs users to `Image Resizer` for 192/512 manifest icons.
3. **Target compressor accepted formats** ([`tools/registry.ts`](tools/registry.ts), [`app/compress-to-100kb/page.tsx`](app/compress-to-100kb/page.tsx), [`app/compress-to-200kb/page.tsx`](app/compress-to-200kb/page.tsx)): Metadata and registry cards previously implied only JPG/WebP inputs; updated to state JPG, PNG, or WebP inputs (outputting JPG or WebP).
4. **404 canonical leak** ([`app/layout.tsx`](app/layout.tsx)): Removed global `alternates.canonical` from `RootLayout` so `app/not-found.tsx` does not declare `/` as its canonical URL; all indexable pages continue setting self-referencing canonicals via `createPageMetadata`.

## 2. Tool Page Improvements (Substantive, Non-Padded)

- Expanded thin copy in [`content/tools.ts`](content/tools.ts) and FAQs in [`tools/imageConverter/pairs.ts`](tools/imageConverter/pairs.ts), `compress-to-100kb`, `compress-to-200kb`, `image-to-base64`, and `favicon-generator` with real file-size behaviors, transparency rules, animation scope notes, and measured byte figures.
- Added metadata stripping guidance links in [`components/ToolGuidance.tsx`](components/ToolGuidance.tsx) for `/remove-image-metadata`, and linked new resize/transparency experiments from compress/resize/convert tool pages.

## 3. Original Measured Browser Experiments

Re-ran [`scripts/measure-images.cjs`](scripts/measure-images.cjs) and [`scripts/browser-fixtures.ts`](scripts/browser-fixtures.ts) in headless Chromium `159.0.8154.107` on `2026-12-16` using deterministic 1200×800 Canvas-generated sources (no camera photos or fabricated numbers):

| Experiment | Source | Output | Output Bytes | Change | Notes |
| --- | --- | --- | --- | --- | --- |
| PNG vs JPG/WebP (texture) | `texture.png` (2,457,363 B) | `texture-80.jpg` / `texture-80.webp` | 463,140 B / 472,872 B | -81.2% / -80.8% | Quality 80; PNG stayed 2,457,363 B |
| PNG vs JPG/WebP (graphic) | `graphic.png` (38,173 B) | `graphic-80.jpg` / `graphic-80.webp` | 22,329 B / 8,442 B | -41.5% / -77.9% | Quality 80; WebP beat JPG on flat graphic |
| Transparency preservation | `transparent.png` (38,158 B) | `transparent-80.jpg` / `transparent-80.webp` | 22,310 B / 8,554 B | -41.5% / -77.6% | JPG flattens alpha (e.g. `transparent-blue.jpg`); WebP keeps alpha |
| JPG quality sweep | `texture-original.jpg` (733,759 B) | `texture-q90` / `q75` / `q50` / `q25` | 595,989 / 422,693 / 300,430 / 172,279 B | -18.8% to -76.5% | Same 1200×800 dimensions |
| Target-size compression | `texture-original.jpg` (733,759 B) | `texture-200kb.jpg` / `texture-100kb.jpg` | 193,521 B (Q28) / 99,526 B (Q15) | -73.6% / -86.4% | Bounded binary search |
| Resizing vs compression | `texture-original.jpg` (733,759 B) | `texture-600x400-q80.jpg` | 85,761 B (600×400, Q80) | -88.3% | Smaller than Q15 100 KB cap at higher quality |
| Exact 400×400 resize modes | `graphic.png` (38,173 B) | `resize-fit.png` / `crop.png` / `stretch.png` | 11,570 / 13,047 / 12,472 B | -69.7% to -65.8% | Exact 400×400 PNG |
| Metadata removal + EXIF orient | `orientation.jpg` (733,795 B, EXIF 6) | `orientation-cleaned.jpg` | 631,169 B (800×1200, Q92) | -14.0% | Upright pixels; `Exif` header removed |

## 4. Guides Hub Organization & New Guides

- Organized [`app/guides/page.tsx`](app/guides/page.tsx) and [`content/guideManifest.ts`](content/guideManifest.ts) into 5 categories: **Compression**, **Image conversion**, **Resizing and dimensions**, **Privacy**, and **Practical troubleshooting**.
- Added 3 experiment-backed guides in [`content/practicalGuides.ts`](content/practicalGuides.ts):
  - `/guides/when-resizing-beats-lowering-quality`
  - `/guides/why-converting-png-to-jpg-changes-transparency`
  - `/guides/how-to-verify-image-metadata-is-removed`

## 5. Trust Pages & Technical SEO

- Expanded [`app/about/page.tsx`](app/about/page.tsx) (testing methodology, accuracy controls, bug-reporting path) and [`app/contact/page.tsx`](app/contact/page.tsx) (actionable bug-report checklist, sensitive-document warning) without inventing names, credentials, or addresses.
- Verified unique titles, meta descriptions, single `<h1>`s, canonical URLs, JSON-LD (`WebSite`, `WebApplication`, `BreadcrumbList`, `Article`, `FAQPage` matching visible FAQs, no `aggregateRating`), `robots.txt`, and `sitemap.xml` across all 45 routes.
