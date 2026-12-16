# Security, Functional & Performance Regression Report

**Date:** 16 December 2026

## 1. Dependency Security Audit Investigation & Fix

- **Why the previous production audit exited with code 1:**
  1. **Offline sandbox behavior:** Inside the restricted terminal sandbox, `npm audit --omit=dev` fails with `ENOTFOUND registry.npmjs.org` because outbound network is blocked.
  2. **Actual production vulnerabilities (confirmed online):** Running `npm audit --omit=dev` against the npm registry reported **2 real production vulnerabilities (1 critical, 1 moderate)**—specifically `next` (`16.3.8`, critical advisories including Image Optimization SVG RCE, Server Actions DoS, and `use cache` disclosure) and `semver` (`7.8.5` under `sharp`, moderate ReDoS). Full `npm audit` reported **16 vulnerabilities (9 moderate, 3 high, 4 critical)**.
- **Fix applied:**
  - Upgraded `next` and `eslint-config-next` from `16.3.8` → `16.5.2` and ran non-breaking `npm audit fix` (without `--force`).
  - Re-ran `npm run security` (`npm audit --omit=dev`): **`found 0 vulnerabilities`** (exit code `0`).
  - Remaining full-tree `npm audit` findings: **3 dev-only test-runner advisories** (`vitest`, `@vitest/mocker`, `tinypool`) which require a breaking `vitest@5.1.2` major upgrade; left untouched per repository policy (`docs/DEVELOPMENT.md`), and dev/test runners are never shipped to visitors.

## 2. Functional & Browser-Only Processing Regression

All checks executed after edits:
- **Lint & Types:** `npm run lint` and `npm run typecheck` passed with 0 errors.
- **Unit & Component Tests:** `npm test` passed **14 test files, 69 tests** (including new test verifying ownership verification stays independent of ad serving).
- **Real Chromium Production Verification (`scripts/verify-production.cjs`, Chrome `159.0.8154.107` on `next start -p 3100`):**
  - All 45 sitemap routes returned HTTP `200`, unique titles/descriptions, one `<h1>`, self-referencing canonicals & OG URLs, parseable JSON-LD, and zero ad scripts.
  - Unknown route `/this-page-does-not-exist` and unknown guide `/guides/not-a-real-guide` returned `404` with `noindex` and **no** homepage canonical leak.
  - Mobile (`390×844`) workflow verified: menu, file selection, transparent PNG → JPG with custom `#0000ff` background, real `.jpg` download (`ffd8` magic bytes), exact `400×400` Fit resize, `100,000`-byte target compression, rejection of fake/renamed `.jpg` text and 21 MiB input, zero horizontal overflow across `320/390/768/1440px`, no-JS guide readability, 0 console/page errors, and 0 third-party network requests.
- **Chromium Fixture Suite (`scripts/measure-images.cjs`):** Verified `impossible` 1-byte target rejection, `invalid` MIME/magic mismatch, `oversized` 21 MiB rejection, `transparency` background fill, `exactResize`, `rotation`, `exifOrientation` + `exifRemoved`, `padded20MiB`, and `excessiveDimensions` (`9000×1`).
- **Remaining physical-device boundary:** Native iPhone/Android gallery/camera capture and OS save-to-device flows require manual testing on physical devices.

## 3. Laboratory Performance vs. Field Core Web Vitals

Measured on local `next start -p 3100` (`next build --webpack`, `390×844` mobile viewport in headless Chrome `159`):

| Route | FCP (Lab) | LCP (Lab) | CLS (Lab) | JS Scripts / Decoded Bytes | Overflow |
| --- | --- | --- | --- | --- | --- |
| `/` | 68 ms | 68 ms | 0 | 13 / 530,617 B | `false` |
| `/compress-to-100kb` | 52 ms | 52 ms | 0 | 13 / 523,574 B | `false` |
| `/image-resizer` | 64 ms | 64 ms | 0 | 13 / 525,674 B | `false` |
| `/heic-to-jpg` | 44 ms | 44 ms | 0 | 13 / 529,089 B | `false` |
| `/guides/compress-image-to-100kb` | 44 ms | 44 ms | 0 | 13 / 525,123 B | `false` |

- **Live production (`https://imagereshaper.com`) pre-deploy check:** `390×844` mobile FCP `64–488 ms`, `0` horizontal overflow, `0` third-party scripts, `0` console errors.
- **Boundary:** Laboratory measurements on desktop Chromium do **not** establish passing field Core Web Vitals (`LCP`, `CLS`, `INP`). Real-user field INP and mobile network LCP remain **Not yet available** until sufficient Chrome UX Report / real-user telemetry is gathered after deployment.
