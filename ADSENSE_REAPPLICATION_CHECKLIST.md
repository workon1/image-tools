# AdSense Reapplication & Deployment Checklist

**Current Classification:** `DEPLOYED & VERIFIED (1fae614)` / `ADSENSE: BLOCKED — MANUAL ACTION REQUIRED` (for AdSense review & ad activation)

## 1. Before Deploying Updated Revision
- [x] `npm run verify` passed (lint, typecheck, 14 test files / 69 tests)
- [x] `npm run security` (`npm audit --omit=dev`) passed with `0 vulnerabilities`
- [x] `npm run build -- --webpack` compiled all 53 static routes cleanly
- [x] Local Chromium verification (`scripts/verify-production.cjs`) passed across all 45 sitemap routes
- [x] Ad serving remains **OFF** (`NEXT_PUBLIC_ADS_ENABLED=false`, `NEXT_PUBLIC_ADS_APPROVED=false`, `NEXT_PUBLIC_CONSENT_CONFIGURED=false`)
- [x] Ownership verification separated (`NEXT_PUBLIC_ADSENSE_VERIFICATION_ENABLED=true`, `<meta name="google-adsense-account">`, static `public/ads.txt`)
- [ ] **Owner review:** Confirm `app/about/page.tsx` and `app/contact/page.tsx` match your authorized public disclosure preferences (add real operator/entity details only if you wish to publish them)

## 2. Deployment & External Verification (Owner Action)
1. [x] Pushed `1fae61445ab14091c3f29b135613b650d3c787ea` to `origin/main`; deployed via Vercel Git Integration (`dpl_FYXEAJVMwmGicykmE2NguTN8ADiH`, `2026-12-16`).
2. [x] Verified live `https://imagereshaper.com/sitemap.xml` lists all 45 URLs and `/nonexistent-audit-404` returns `404` with `noindex` and no homepage canonical tag.
3. **Verify `hello@imagereshaper.com` inbox delivery:** Cloudflare Email Routing MX records are present (`route1–3.mx.cloudflare.net`), but actual end-to-end delivery to your inbox requires sending a test email from an external address and confirming receipt.
4. Submit/refresh `https://imagereshaper.com/sitemap.xml` in Google Search Console and let Google recrawl the updated tool, guide, About, and Contact pages.

## 3. AdSense Dashboard & CMP Checks (Before Requesting Review)
1. **Retrieve the exact prior rejection reason** from AdSense → **Sites** → `imagereshaper.com` → **Review details / Policy center** (currently `UNKNOWN`).
2. **Confirm site ownership verification method** in AdSense (`google-adsense-account` meta tag and `ads.txt` are both live for `ca-pub-1666138461833732`).
3. **Keep Auto Ads OFF** in AdSense account settings (or exclude tool, error, and legal routes) so Auto Ads cannot inject ads over tool buttons once the AdSense script ever loads.
4. **Do not request AdSense review until** the updated codebase is deployed live and `hello@imagereshaper.com` delivery is confirmed.

## 4. After AdSense Approval (Before Enabling Ads)
1. Create a Google Funding Choices (or other Google-certified CMP) message for EEA/UK/Switzerland in AdSense → **Privacy & messaging** and copy the exact HTTPS `fundingchoicesmessages.google.com` script URL into `NEXT_PUBLIC_CMP_SCRIPT_URL`.
2. Create one responsive display unit in AdSense and put its real numeric slot ID into `NEXT_PUBLIC_ADSENSE_INLINE_SLOT`.
3. Test consent grant, denial, revocation ("Cookie settings" footer link), and Global Privacy Control (`GPC`) in a preview deployment before setting `NEXT_PUBLIC_CONSENT_CONFIGURED=true`, `NEXT_PUBLIC_ADS_APPROVED=true`, and `NEXT_PUBLIC_ADS_ENABLED=true`.
4. Never place ads near upload dropzones or Download buttons or disguise ads as UI controls.
