# Image Tools

Development map, verification modes and current engineering blockers: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

Browser-based image tools. Convert, resize, crop, compress, encode to Base64, and generate favicons entirely in the user's browser. Files are not uploaded to a server.

## Project overview

This is a Next.js App Router site structured as a suite of image tools. Every tool processes files in the browser. Ads stay off until you enable them.

Design goals, in order:

1. Correct conversion
2. Privacy (client-side processing)
3. Clear user experience
4. Performance on modest devices
5. Maintainable modules for the next tools
6. SEO from day one
7. Monetization hooks without ads in the MVP

## Architecture

```
app/                     Routes, metadata, sitemap, robots
components/              Shared UI (header, uploader, FAQ, ads slot, …)
config/                  Site URL, feature flags, env parsing
hooks/                   Object-URL lifecycle helpers
lib/                     Conversion, validation, formats, analytics
tools/                   One folder per tool
  registry.ts            Catalog of available tools
  imageConverter/        Converter + JPG/PNG/WebP pair pages
  imageResizer/
  imageCompressor/
  targetCompressor/      Compress to 100 KB / 200 KB
  imageCropper/
  imageToBase64/
  faviconGenerator/
```

Adding a tool later means:

1. Create `tools/yourTool/` with a client component and any lib helpers.
2. Register it in `tools/registry.ts`.
3. Add a route such as `app/image-resizer/page.tsx`.
4. Reuse `ImageUploader`, `ImagePreview`, `Header`, `Footer`, and `AdSlot`.

Live tools: `/image-converter`, `/jpg-to-png`, `/png-to-jpg`, `/jpg-to-webp`, `/webp-to-jpg`, `/image-resizer`, `/image-compressor`, `/compress-to-100kb`, `/compress-to-200kb`, `/image-cropper`, `/image-to-base64`, `/favicon-generator`, `/tools`.

## How image conversion works

No WASM encoder and no server round-trip.

1. Validate the file (size, extension, MIME type, and magic bytes).
2. Decode with `createImageBitmap` (falls back to `HTMLImageElement`).
3. Draw onto a `canvas`.
4. Export with `canvas.toBlob(mime, quality)`.
5. Offer a local blob download.
6. Revoke object URLs and reset canvas dimensions so memory can be released.

Quality (10–100, default 80) applies to JPG and WebP. PNG is lossless; the UI explains that the slider does not apply. Transparent pixels use your chosen JPG background color (white by default).

### Browser APIs and limits

| Capability         | Notes                                                             |
| ------------------ | ----------------------------------------------------------------- |
| JPG / PNG encode   | Universal in current browsers                                     |
| WebP decode        | Widely supported                                                  |
| WebP encode        | Chrome, Edge, Firefox, Safari 16+ (this app targets Safari 16.4+) |
| Very large bitmaps | Rejected before draw (max 8192px on a side, 25 megapixels)        |
| HEIC / GIF / SVG   | Not in the MVP. SVG is excluded so it cannot execute as markup    |

If encoding is unavailable, the UI shows a clear error. The app never silently uploads the file as a fallback.

## Privacy

- Images never leave the device for conversion.
- Nothing is written to `localStorage` or a database.
- Analytics, when enabled, only receive event names and coarse facts (format, size bucket). Filenames and pixels are blocked.
- See `/privacy` for the user-facing policy.

## Installation

```bash
npm install
cp .env.example .env.local
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Testing

```bash
npm test
```

Watch mode: `npm run test:watch`.

Coverage includes file validation, format detection, size limits, conversion config, filename sanitization, and the converter workflow (upload → format → convert → result → download), including invalid and oversized files.

## Build

```bash
npm run build
npm run start
npm run lint
npm run typecheck
```

## Deployment

The app is a standard Next.js site. Pages are statically generated; conversion is client-side. You are not locked to one host.

### Vercel

Connect the repo and deploy. Set `NEXT_PUBLIC_SITE_URL` to the production origin.

### Cloudflare Pages (or any static host)

In `next.config.ts`, enable:

```ts
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
};
```

Build, then publish the `out/` directory. Set `NEXT_PUBLIC_SITE_URL` at build time so canonical URLs, Open Graph tags, `robots.txt`, and `sitemap.xml` use the real origin.

## Environment variables

See `.env.example`. Public settings are compiled at build time; rebuild after changing them. Keep all private credentials out of `NEXT_PUBLIC_*`.

- `NEXT_PUBLIC_SITE_URL`: canonical origin, `https://imagereshaper.com` in production.
- `NEXT_PUBLIC_CONTACT_EMAIL`: configured public contact mailbox.
- `NEXT_PUBLIC_ANALYTICS_ENABLED`, `NEXT_PUBLIC_ANALYTICS_PROVIDER` (`none`, `console`, `ga4`) and `NEXT_PUBLIC_GA_MEASUREMENT_ID`: analytics configuration.
- `NEXT_PUBLIC_CMP_SCRIPT_URL`: exact published Google Funding Choices HTTPS script URL. No URL is guessed for the owner.
- `NEXT_PUBLIC_CONSENT_CONFIGURED`: leave false until consent updates, denial, revocation and GPC have been tested. Third-party analytics and ads remain disabled without this configuration.
- `NEXT_PUBLIC_ADSENSE_CLIENT_ID`: real publisher ID, used in verification metadata. The static `public/ads.txt` retains the supplied seller record.
- `NEXT_PUBLIC_ADSENSE_VERIFICATION_ENABLED`: controls the `google-adsense-account` ownership verification meta tag independently of ad serving (defaults to `true` when client ID is set).
- `NEXT_PUBLIC_ADS_ENABLED`, `NEXT_PUBLIC_ADS_APPROVED`, `NEXT_PUBLIC_ADSENSE_INLINE_SLOT`: ad serving additionally requires approval confirmation and a real placement ID. Default off.
- Premium, API and affiliate flags are reserved and unused.

## How to add another image tool

1. Put shared file helpers in `lib/` if other tools will need them.
2. Add `tools/imageResizer/` (component + hook).
3. Append an entry to `tools/registry.ts` with `status: "available"`.
4. Create `app/image-resizer/page.tsx` with `createPageMetadata`.
5. Keep processing in the browser unless a future tool truly cannot.

## Analytics and consent

The existing `track()` abstraction supports GA4, a local console provider, and a no-op provider. It permits only known route/tool/guide identifiers, format enums and safe error categories. It drops filenames, image content, dimensions, arbitrary strings and embedded metadata. Download events record a button click; browsers do not confirm a completed save to the app.

Consent Mode starts with denied storage worldwide. Publish and verify the consent provider before setting `NEXT_PUBLIC_CONSENT_CONFIGURED=true`; advanced Consent Mode can still send cookieless requests when storage is denied. Review GA4 automatic/enhanced measurement and retention in the account. See `docs/adsense-readiness.md` for configuration boundaries.

## Advertising

Verification metadata and ads.txt are separate from ad serving. No ad-serving script loads with the default configuration. A labeled, reserved placement is available after guide content; tool and error pages have no ad slots. Ad serving needs owner-confirmed approval, a real inline slot, and verified consent configuration. Account Auto Ads settings must also be disabled or appropriately excluded before enabling this controlled placement.

## Guides and reproducible examples

Guide metadata is in `content/guideManifest.ts`; supporting sections are in `content/guides.ts` and `content/practicalGuides.ts`. Server rendering keeps instructions, examples and contextual links readable without JavaScript. `content/exampleResults.json` records actual encodings from original programmatically generated samples. Synthetic texture is explicitly not presented as a photo benchmark.

To regenerate examples with Chrome and a test-only Playwright installation:

```bash
PLAYWRIGHT_MODULE=/absolute/path/to/playwright node scripts/measure-images.cjs
```

Start the production server on port 3100 and run:

```bash
PLAYWRIGHT_MODULE=/absolute/path/to/playwright node scripts/verify-production.cjs
```

`TEST_BASE_URL` can change the local test origin. These runners use existing esbuild from the dependency tree; no browser automation package is sent to site visitors. Browser results are saved to `docs/browser-validation.json`. Native iPhone/Android camera and save-to-device behavior still require physical-device testing.

The security patch is Next.js 16.5.2. Use `npm run build` in an unrestricted environment or `npm run build -- --webpack` if Turbopack encounters local worker-port restrictions.

## Scripts

| Script              | What it does               |
| ------------------- | -------------------------- |
| `npm run dev`       | Local development server   |
| `npm run build`     | Production build           |
| `npm run start`     | Serve the production build |
| `npm test`          | Vitest once                |
| `npm run lint`      | ESLint                     |
| `npm run format`    | Prettier                   |
| `npm run typecheck` | TypeScript                 |
