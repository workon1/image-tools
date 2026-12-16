# AdSense Verification, Consent & Analytics Report

**Date:** 16 December 2026

## 1. Separation of Verification, Approval, Activation & Consent

Inspected [`components/AdSenseScript.tsx`](components/AdSenseScript.tsx), [`components/AdSlot.tsx`](components/AdSlot.tsx), [`config/features.ts`](config/features.ts), [`config/env.ts`](config/env.ts), [`app/layout.tsx`](app/layout.tsx), [`components/ConsentMode.tsx`](components/ConsentMode.tsx), [`components/ConsentManager.tsx`](components/ConsentManager.tsx), `next.config.ts`, `public/ads.txt`, and the former empty `app/ads.txt/` directory.

### Findings
- Before this update, `app/layout.tsx` emitted `<meta name="google-adsense-account">` directly from `env.adsenseClientId` while `config/features.ts` only modeled `features.ads.enabled`. Ownership verification worked on live (`ca-pub-1666138461833732` + `/ads.txt`), but verification was not explicitly modeled in `features.ads`, and an empty `app/ads.txt/` directory remained in `app/`.
- `AdSenseScript.tsx` is only mounted inside `AdSlot.tsx` (rendered only in `GuideArticle.tsx`) and stays unmounted whenever ads are disabled—meaning `adsbygoogle.js` never executes or triggers Auto Ads before approval and consent readiness.

### Implemented Controls
1. **Ownership verification** (`features.ads.verificationEnabled`): Controlled by `NEXT_PUBLIC_ADSENSE_VERIFICATION_ENABLED` (default `true`) + `NEXT_PUBLIC_ADSENSE_CLIENT_ID`, driving `<meta name="google-adsense-account">` in `app/layout.tsx` plus static `public/ads.txt` (`google.com, pub-1666138461833732, DIRECT, f08c47fec0942fa0`). Independent of ad serving.
2. **Approval status** (`features.ads.approved`): `NEXT_PUBLIC_ADS_APPROVED` (remains `false`).
3. **Advertising activation** (`features.ads.servingRequested` + `inlineSlotId`): `NEXT_PUBLIC_ADS_ENABLED` (remains `false`) and `NEXT_PUBLIC_ADSENSE_INLINE_SLOT` (blank; never fabricated).
4. **Consent configuration** (`features.ads.consentReady`): `NEXT_PUBLIC_CONSENT_CONFIGURED` (`false`) and HTTPS `NEXT_PUBLIC_CMP_SCRIPT_URL` restricted strictly to `fundingchoicesmessages.google.com`.
5. **Removed `app/ads.txt/`**: Empty directory removed; `public/ads.txt` serves `/ads.txt` with `text/plain; charset=utf-8`.

## 2. Analytics Evaluation & Privacy Boundaries

| Option | Operating Cost | Consent Impact | Fit for ImageReshaper |
| --- | --- | --- | --- |
| **Cloudflare Web Analytics** | Free | Cookieless RUM beacon; low overhead | Strong lightweight option if only aggregate traffic/CWV is needed, though no custom tool funnel events without extra work. |
| **Plausible** | Paid hosted or self-hosted server | Cookieless, privacy-focused | Good UX, but adds monthly SaaS cost or server maintenance. |
| **Existing GA4 (`lib/analytics.ts`)** | Free | Requires Consent Mode v2 + verified CMP | Already built with strict allowlist (`sanitizePayload` drops filenames, pixels, EXIF, dimensions, arbitrary strings) and fails closed while `NEXT_PUBLIC_CONSENT_CONFIGURED=false`. |

**Recommendation:** Keep the single existing GA4 implementation (`NEXT_PUBLIC_ANALYTICS_ENABLED=true`, `G-G9PFRHTLWW`) gated behind `consentReady` rather than loading multiple analytics providers. Activate it once the Google Funding Choices CMP script URL is published and tested (or swap to Cloudflare Web Analytics if you prefer zero cookie consent for analytics alone).

## 3. Advertising & Consent Readiness Status

- **Live state:** Ad serving is **OFF**. Zero `adsbygoogle.js` requests occur.
- **Compliance verification:**
  - `AdSlot` is labeled `"Advertisement"`, reserves `min-h-[280px]`, and exists only after substantive guide content (`GuideArticle.tsx`)—never near upload/download controls, error pages, or legal pages.
  - `ConsentMode.tsx` defaults all four Google parameters (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`) to `denied` worldwide with `ads_data_redaction=true`.
  - `GpcConsent.tsx` reinforces denial on `navigator.globalPrivacyControl`.
  - For EEA/UK/Switzerland traffic, Google requires a Google-certified CMP (e.g., Google Funding Choices) configured in the AdSense/Funding Choices console before serving ads.
- **Note:** Account-level Auto Ads must be disabled or excluded from tool/legal/error routes in the AdSense dashboard before enabling `NEXT_PUBLIC_ADS_ENABLED=true`.
