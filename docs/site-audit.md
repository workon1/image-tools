# Site audit — 6 October 2026

## Scope and evidence

Initial audit completed before application edits. Next.js 16.3.2, React 19, TypeScript, Canvas; no upload API, authentication, database, or server image storage found. Core tools accept JPG/PNG/WebP; HEIC has a separate dynamically imported decoder. No public tool requires login. The exact AdSense rejection is unavailable; low-value content is a hypothesis, not a confirmed diagnosis.

Public homepage and ads.txt fetched successfully over HTTPS from this environment. ads.txt contains the supplied publisher record. Web search fetch failed, while direct HTTP fetch succeeded: that is not proof of a Google crawler problem or of indexing. Local source and deployed homepage share the converter-first headline, guides, and tool navigation. Account status, Search Console coverage, CMP publication, geographic behavior, real-user CWV, and AdSense review details remain account/deployment checks.

## Route inventory (before changes)

- `/about`
- `/compress-jpg`
- `/compress-png`
- `/compress-to-100kb`
- `/compress-to-200kb`
- `/compress-webp`
- `/contact`
- `/do-not-sell`
- `/favicon-generator`
- `/guides/[slug]`
- `/guides`
- `/heic-to-jpg`
- `/image-compressor`
- `/image-converter`
- `/image-cropper`
- `/image-resizer`
- `/image-rotate`
- `/image-to-base64`
- `/jpg-to-png`
- `/jpg-to-webp`
- `/licenses`
- `/`
- `/png-to-jpg`
- `/png-to-webp`
- `/privacy`
- `/remove-image-metadata`
- `/terms`
- `/tools`
- `/webp-to-jpg`
- `/webp-to-png`

`/guides/[slug]` publishes 10 entries from content/guides.ts. Additional public resources: /robots.txt, /sitemap.xml, /ads.txt, Google verification files, icon/OG/Twitter image routes. next.config.ts defines 301 aliases for compress/convert/resize/crop/rotate/flip and host aliases; these are not sitemap entries. Unknown URLs use app/not-found.tsx. No private/API/temp result routes found; results are browser state.

## Prioritized findings and proposed fixes

### P1 — processing and privacy

- **Observed:** config/env.ts uses process.env[name]. Installed Next docs explicitly state dynamic lookups are not inlined. Server and browser analytics/ad flags can disagree. Use literal public env references.
- **Observed:** imageCompression.ts calls renderImage on every quality attempt; each call decodes the source. Up to 70 decodes plus dimension passes. Decode once per job, bound attempts/time, yield between encodes, support cancellation and explain changes.
- **Observed:** canvasToBlob accepts fallback MIME; a browser could return PNG for a requested type. Validate output MIME and cancellation after encoding.
- **Observed:** square resizer presets disable ratio lock and stretch without explicit mode. Add named fit/crop/stretch modes and disclose upscaling.
- **Observed:** conversion hardcodes white for JPG transparency. Add an explicit background choice.
- **Observed:** AdSense loads site-wide whenever analytics is enabled, with a pause property and unverified CMP assumption. Remove this coupling, preserve publisher verification through metadata + ads.txt, restrict serving to configured editorial placement after approval/CMP checks. Fail closed on analytics until consent infrastructure is explicitly configured.
- **Observed:** regional consent defaults grant globally, privacy copy assumes CMP is working. Use denied defaults globally, describe actual behavior, document account-only consent validation.
- **Observed:** analytics sanitization is a key denylist; arbitrary sensitive strings can pass under different keys. Use a bounded allowlist and static known routes. Browser download click cannot prove OS save completion; do not label it completed.

### P2 — content, SEO, UX

- Existing server components render headings, prose, FAQ and links without client execution. Tools themselves correctly require JavaScript, but need a useful noscript explanation.
- Existing paired conversion pages use specific formats; keep them. 100/200KB routes share implementation; unify choices in one reusable target widget and explain distinct portal tradeoffs without multiplying URLs.
- Existing guides are mostly prose with hypothetical examples, no reproducible processing fixtures. Add original generated fixtures and real browser measurements, update overlapping guides, add only missing distinct questions.
- Guides have brand author in JSON-LD but no visible attribution. datePublished incorrectly equals dateModified. Remove unverified publication dates; show maintained-by brand and real local revision date (deployment pending).
- Sitemap lastModified is uniformly 2026-09-03 even for later guide changes. Use known guide dates; omit dates where uncertain.
- AdSlot is immediately beneath processing controls, only 90px reserved, no visible label; move to end of substantive guide content, reserve space, exclude errors/legal/tools.
- Image decode dimension failures can leak a bitmap/object URL. Object URLs created during render can leak under aborted React renders. Correct lifecycle cleanup.
- Same-name/same-size file keys can retain stale results. Use selection identities; cancel outstanding tasks on selection changes/unmount.
- Multiple selection is a queue, not batch export. Preserve queue, add bounded sequential conversion if practical; no unsupported ZIP or automatic-download promises.
- Owner legal identity and original publication dates unavailable. Do not invent them. Contact is configured hello@imagereshaper.com; prior user reports email works, delivery not retested.
- Favicon guide mentions 192/512 alongside generator exports that stop at180. Clarify limitations.

### Remaining risks / verification boundaries

Dimension caps (8192/25MP) are currently checked after decode, so they are not complete decompression-bomb protection. HEIC decoding is separate and not broadly cross-device tested. Native camera, iOS download behavior, screen-reader behavior, production regional consent, and real field performance require manual checks. No new compliance, approval or earnings claims are justified.

## Implementation plan

1. Fix processing correctness, bounded compression and result explanations; improve exact resize and transparency controls.
2. Correct config, analytics allowlist, ad verification/serving separation and consent defaults; align privacy text.
3. Improve homepage workflow discovery; add measured examples and six useful guide topics using existing content model; contextual tool links and truthful schema.
4. Test actual browser pipeline, mobile viewport and production HTML/routes; run lint/typecheck/unit/build/security audit. Record results and unresolved checks in docs/adsense-readiness.md.

## Implementation and verification outcome — 6 October 2026

Implemented bounded target compression with decimal size presets and cancellation; reused image decodes; added exact Fit/Crop/Stretch resizing and explicit JPG transparency backgrounds. Fixed stale selection results, object URL/decoded-image cleanup and numeric input editing. A real keyboard test revealed that typing 400 previously produced 1600; draft input state and regression tests now cover this.

Corrected the mobile header CTA visibility and compacted the homepage so upload is visible in the tested phone viewport. Updated three existing guides and added three distinct guides covering six requested topics, with owned synthetic images processed through the real pipeline. Added contextual tool/guide links and useful server-rendered examples. Corrected publication-date claims, sitemap dates and favicon/batch limitations.

Separated publisher verification from ad serving, gated serving on explicit approval and verified CMP configuration, restricted analytics payloads and corrected Next client environment access. Ads remain disabled; analytics now requires an explicitly configured consent integration. Privacy and Terms describe these behaviors. Existing live account settings were not inspected or changed.

Updated Next and its matching ESLint configuration to 16.3.8 and applied non-forced dependency fixes. Lint, typecheck, 68 tests, webpack production build and real Chrome production workflows passed. All 42 sitemap pages passed local route/metadata checks. Full results are in `browser-validation.json` and `adsense-readiness.md`. Production audit reports zero known vulnerabilities; eight development dependency advisories remain. Physical-device, deployed-host, field performance and account-only checks remain open. No AdSense approval or confirmed rejection diagnosis is claimed.

## Official guidance reviewed

- https://support.google.com/adsense/answer/81904 — generic reasons are not account-specific diagnosis.
- https://support.google.com/adsense/answer/48182 — genuine traffic, clear navigation, no deceptive ads.
- https://support.google.com/adsense/answer/13554116 — certified CMP requirements for relevant regional ad traffic; certification is not a legal compliance guarantee.
