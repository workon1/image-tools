# Google Search Console Checklist

## Local Evidence Status
- **Search Console API / account access:** Unavailable from this environment.
- **Verification artifacts present in repo:** `public/google3f144776359defe9.html` and `public/googleb05871e05fbec397.html` (and Cloudflare DNS is active for `imagereshaper.com`).
- **Indexed pages, crawl errors, impressions, clicks, queries:** **Unavailable locally.** Do not rely on `site:imagereshaper.com` counts or fabricate traffic metrics.

## Manual Owner Inspection Steps

1. **Open Google Search Console** for the `imagereshaper.com` domain property (or URL-prefix `https://imagereshaper.com`).
2. **Verify ownership** if not already active (prefer Cloudflare DNS `TXT` verification on the domain property so `www` and apex share data).
3. **Inspect Sitemaps:**
   - Check `Sitemaps` → confirm `https://imagereshaper.com/sitemap.xml` is submitted and status is `Success` (after deploying the updated build, expect **45** discovered URLs).
4. **Inspect Page Indexing (`Indexing → Pages`):**
   - Record counts for **Indexed** vs **Not indexed**.
   - Review `Crawled - currently not indexed` and `Discovered - currently not indexed` (pay attention to `/compress-to-200kb`, `/webp-to-jpg`, `/webp-to-png`, `/compress-jpg`, `/compress-png`, `/compress-webp`).
   - Confirm `Duplicate without user-selected canonical` or `Google chose different canonical` is clear—especially confirm `/www` and `.vercel.app` are redirected cleanly and `404` URLs are excluded.
5. **Inspect Live URLs:**
   - Run **URL Inspection → Test Live URL** on `/`, `/compress-to-100kb`, `/compress-to-200kb`, `/heic-to-jpg`, `/guides`, `/about`, and `/contact` after deploying the updated revision.
6. **Check Manual Actions & Security Issues:**
   - Confirm both **Manual actions** and **Security issues** report *"No issues detected"*.
7. **Record Baseline Search Performance (`Performance → Search results`):**
   - Export last 28 days / 3 months of **Total clicks**, **Total impressions**, **Top queries**, and **Top landing pages** before making future expansions.
8. **Note on AdSense:** Search Console verification and indexed page count do not by themselves guarantee AdSense approval, though indexing visibility helps confirm Google can crawl and evaluate your updated pages.
