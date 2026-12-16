# Post-Approval Backlog & Monetization Roadmap

**Important:** All items below are intentionally **frozen** during the AdSense approval recovery phase. Do **not** implement these until `imagereshaper.com` is deployed, Search Console baseline is established, and AdSense approval is resolved.

---

## 1. Frozen Feature Backlog (Deferred)

1. **Interactive Before/After Comparison Slider:** Split-screen drag preview + 100% zoom inspection in `ImagePreview` to help visitors compare compression artifacts visually.
2. **In-Session Tool Chaining:** One-click handoff of a processed output blob from `ResultSummary` into Compress, Resize, Crop, or Strip Metadata without re-downloading and re-uploading.
3. **Client-Side Batch ZIP Downloads:** Process multiple selected images sequentially and package downloads into a single `.zip` using a small MIT-licensed archive library (avoiding LGPL complications) while respecting mobile memory limits.
4. **Browser-Side Redaction & Blur Tool (`/redact-image`):**
   - **Critical safety distinction:** Distinguish **irreversible solid-fill redaction** (permanently overwriting pixel blocks with solid color rectangles so underlying text/faces cannot be reconstructed) from **visual blur or pixelation** (which is *not* cryptographically irreversible against deblurring/reconstruction on sensitive IDs).
5. **Interactive Calculators:** Print DPI / physical dimension calculator (inches/cm ↔ pixels at 150/300 DPI) and aspect-ratio calculator.
6. **Additional Format Support:** Evaluate AVIF encoding/decoding support across Safari/Chrome/Firefox and safe multi-frame handling before advertising new formats.
7. **Non-Ad Monetization / Pro Tier / User Accounts / Server Processing:** Deferred indefinitely unless clear user demand justifies ongoing backend/support overhead; preserve browser-only privacy positioning for core tools.

---

## 2. Post-Approval Advertising, Traffic & Operations Roadmap

### A. Policy-Safe Ad Placement & RPM Optimization (After Approval & Verified CMP)
- Start with the single labeled, CLS-reserved (`min-h-[280px]`) editorial `AdSlot` below guide content (`GuideArticle.tsx`).
- Once live viewability and policy compliance are confirmed, evaluate adding **one** clearly separated, below-the-fold `AdSlot` inside `ToolPage.tsx` strictly **below** `RelatedTools` / `FAQ` (never adjacent to the uploader, tool controls, or Download buttons, and never on `/privacy`, `/terms`, `/do-not-sell`, `/licenses`, `/contact`, or `404`).
- Keep `Auto Ads` disabled or restricted away from interactive tool UIs to prevent accidental clicks and CLS regressions.
- Track **page RPM** (`revenue / monetized pageviews * 1000`), consent opt-in rates by region, and Core Web Vitals (`LCP`, `CLS`, `INP`) after enabling scripts.

### B. Organic Traffic & High-Performing Query Expansion
- Review Search Console weekly after indexing stabilizes:
  - Improve titles/intros on queries with high impressions and low CTR (without clickbait).
  - Expand existing tools or add genuinely distinct workflows only where Search Console queries show real unmet demand (e.g., exam/passport preset templates or EXIF tag viewer).
  - Double down on top-converting educational guides that drive `guide_to_tool_click` and successful local conversions.

### C. Repeat Usage & Low-Maintenance Operations
- Evaluate lightweight installable PWA caching for repeat visitors once the static shell is stable.
- Keep zero server-side conversion infrastructure, zero databases, and automated `npm run verify` + `npm run security` checks in CI so ongoing hosting and maintenance stay minimal.
- Monitor uptime and monthly `npm audit` advisories without introducing heavy operational dependencies.
