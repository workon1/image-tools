# Development map

Use README.md for installation, architecture, environment and deployment details. Existing audit reports are dated evidence; this file is the concise current engineering handoff. Update only after meaningful changes.

## Boundaries and navigation

- Next.js App Router, TypeScript, React and Tailwind; npm with package-lock.json.
- `tools/` owns tool interfaces; `lib/imageRender.ts` renders browser Canvas output, `lib/imageCompression.ts` searches target sizes, `lib/imageInspection.ts` validates/decodes inputs. `hooks/` owns selection, cancellation and object URLs.
- `content/` owns tools and guide content; `app/sitemap.ts` and metadata helpers own discoverability. Existing README covers adding tools and analytics.
- Keep images on-device. Use synthetic fixtures; do not log filenames, pixels or sensitive image metadata. Preserve disabled-by-default ad/consent gates.
- Limits are validated after decode; do not claim complete decompression-bomb protection. HEIC and real iOS/Android behavior need separate compatibility evidence.

## Commands and risk

- `npm run dev`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`: existing commands.
- `npm run test:fast`: utility/format/validation smoke tests only. It is not an impact-analysis engine or release substitute.
- `npm run verify`: lint, typecheck and all unit tests.
- `npm run security`: production dependency advisory check; contacts the npm audit service with package metadata. A nonzero result must be reviewed, never suppressed.
- `npm run release-check`: verify, security and build; no deploy or external account mutation. Also run configured end-to-end checks before release.
- `npm run test:e2e`: existing real-browser verification runner. Requires an existing Playwright module/browser and a separately started production server at TEST_BASE_URL (default localhost:3100). Use PLAYWRIGHT_MODULE when the module is supplied externally and TEST_REPORT_PATH for a scratch receipt. The default receipt remains docs/browser-validation.json; only update it for an intentional verification run.
- For local tracked-source secret checks, optionally use `python3 ~/.codex/engineering/scripts/scan_secrets.py .` if the shared tool is installed. Its exclusions and clean result do not prove that history/private/untracked files contain no secrets.

FAST changes use narrow checks; STANDARD changes use affected regression and diff review; DEEP applies to privacy, resource/security limits and releases. Shared config/dependency changes require all relevant tests. Keep mandatory gates even when a small smoke test passes.

## Current handoff — 16 December 2026

- AdSense recovery, SEO, verification separation, and security patch pass deployed to `https://imagereshaper.com` (`1fae61445ab14091c3f29b135613b650d3c787ea`, Vercel deployment `dpl_FYXEAJVMwmGicykmE2NguTN8ADiH`; rollback target `dpl_4oQBrmP7DDvRjYAPe7GMqLbQxzMk`).
- Updated Next.js and `eslint-config-next` to `16.5.2` and ran non-breaking `npm audit fix`: production dependency audit (`npm run security`) reports 0 vulnerabilities. Full `npm audit` retains 3 dev-only test-runner advisories (`vitest`/`@vitest/mocker`/`tinypool`) requiring a breaking `vitest@5` major upgrade (accepted residual dev/CI risk).
- Vercel production build succeeded cleanly with Next.js `16.5.2` (Turbopack), confirming the local Turbopack failure (`connect EPERM`) was local-sandbox-specific.
- Separated `NEXT_PUBLIC_ADSENSE_VERIFICATION_ENABLED` from `NEXT_PUBLIC_ADS_APPROVED`, `NEXT_PUBLIC_ADS_ENABLED`, and consent readiness; removed redundant empty `app/ads.txt` directory and prevented `404` from inheriting homepage canonical metadata.
- Expanded reproducible Chrome fixtures (`content/exampleResults.json`), enriched tool pages, organized guides into 5 categories with 3 new measured guides, and strengthened About/Contact trust pages.
- Live smoke tests passed across all 45 sitemap routes and real browser image workflows; ads and analytics remain disabled pending owner account confirmation, Search Console review, and verified CMP setup.
