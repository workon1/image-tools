# Content and traffic plan

Prepared 6 October 2026. These are local changes, not a claim of publication or indexing.

## Positioning and initial workflows

Image Reshaper helps people meet a byte cap, set exact dimensions, and convert actual image formats without uploading image bytes. Keep the converter accessible on the homepage and link directly to compression and resizing. Standard tools support JPG/PNG/WebP; HEIC remains separate. No account is required.

Keep existing canonical routes rather than creating size/keyword permutations. The 100/200KB routes share a preset selector and their existing contextual explanations. Do not add a new indexable page for each preset. Format-pair pages remain useful for format-specific input/output intent; review Search Console before expanding them.

## Six practical topics

- `/guides/compress-image-to-100kb`: revised to cover decimal 100,000/200,000-byte limits, dimension tradeoffs, and recorded output sizes.
- `/guides/resizing-vs-compression`: new, compares exact 400×400 Fit/Crop/Stretch exports.
- `/guides/jpg-vs-png-vs-webp`: revised with generated texture, graphic and alpha examples. Texture is explicitly synthetic, not a photo benchmark.
- `/guides/blurry-after-resizing`: new, diagnoses upscaling, lossy re-encoding and display scaling.
- `/guides/image-size-for-website-speed`: revised; separates file bytes from actual page performance.
- `/guides/image-upload-errors`: new, explains byte/dimension/format checks and tested invalid inputs.

Examples live under public/examples; records under content/exampleResults.json. Reproduce with scripts/measure-images.cjs and an installed Playwright module plus Chrome. They use the real production processing functions. The guide records browser/version/date; a different encoder can produce different sizes. Do not replace measured values with estimates. Brand attribution is visible, with no invented named author or credentials. Original publication dates were not established, so datePublished is omitted. The revision date is not a claim that changes are already live.

## Days 1–14: publish and establish a baseline

After owner authorization, deploy and verify public URLs, canonical host, robots, sitemap, examples, 404 and regional consent. In Search Console select the existing domain property, submit `https://imagereshaper.com/sitemap.xml`, inspect a few principal tools/guides, test live URL and request indexing if appropriate. Submission is not a guarantee of indexing; repeatedly submitting the same URL does not improve its value.

Record weekly impressions, clicks, queries and landing pages from Search Console. Set up consent before enabling GA4. Link the existing GA4 web stream to the verified Search Console property using account access. Do not invent baseline traffic numbers when account data is unavailable.

Share one useful demonstration at a time: a downloadable before/after byte-cap example, a fit-vs-crop image, or a transparent PNG→JPG example. Explain the tradeoff and link to the matching tool. Post only where permitted, disclose ownership, answer the actual question, and avoid automated community posting.

## Days 15–45: improve pages with evidence of demand

Review queries and pages weekly. For a page with impressions but few clicks, compare its title and introduction to the actual query; avoid clickbait. For tool visits without successful processing, inspect safe failure categories and reproduce issues. Compare guide-to-tool clicks and download-button clicks by known tool/guide identifier.

A browser can observe a download request, not a completed save to disk; do not call download_clicked a completed-download metric. Consent denial and blockers mean analytics is incomplete. Use Search Console for search queries, not guessed keyword volume.

Fix usability or output issues before adding more articles. If visitors repeatedly need a distinct workflow, add one substantive worked example to its existing page. Ask the owner for a licensed real photograph if a photo-specific comparison is warranted; current texture results must not be presented as photo results.

## Days 46–90: decide what deserves expansion

Compare the last 28 days to the preceding period, allowing for small samples and seasonality. Prioritize useful pages that receive relevant queries and successful tool use. Consolidate pages if their intent and supporting content are genuinely redundant; preserve redirects and internal links. Add only a distinct task supported by a working pipeline and verified examples.

Before requesting another AdSense review, retrieve the exact account/site issue, verify the published changes and check consent/ad placement. Approval alone produces no traffic. Avoid purchased traffic, self-clicks, click exchanges, backlink spam and bulk keyword pages.

## Instrumentation contract

When enabled, the provider-independent track() accepts only known public routes, tool/guide identifiers, supported format enums and safe failure-code enums. Arbitrary strings, filenames, image bytes, dimensions, metadata and extra keys are dropped. GA4 itself can receive network/device information when loaded; turn off unwanted automatic/enhanced measurement in the GA4 account. No account changes were made here.

Useful funnel: known page_view → tool_opened → processing_started → processing_completed or processing_failed → download_clicked; guide_to_tool_click connects editorial use to tools. No event proves that a destination form accepted a file.
