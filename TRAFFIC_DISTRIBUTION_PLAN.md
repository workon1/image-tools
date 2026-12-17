# Traffic Distribution & Growth Measurement Plan (Stage 3)

**Important Notice:** Zero automated outreach messages, link purchases, spam posts, or manufactured reviews are permitted. Referral traffic and earned links are treated strictly as experiments requiring human review and permissioned outreach before sending.

## Run B Qualification Audit (2026-12-17)

Every existing prospect URL below was re-checked live via HTTP fetch on `2026-12-17` (zero messages sent; zero new prospects added):

| # | Prospect | HTTP Status | Qualification Decision | Rationale |
| --- | --- | --- | --- | --- |
| 1 | Purdue Card Services | `200` | **Qualified (Manual Review)** | Directly helps students with `.heic` iPhone portrait formatting (`purdue.edu` public page). |
| 2 | Louisville Cardinal Card | `200` | **Qualified (Manual Review)** | Direct email `cardinalcard@louisville.edu` observed in HTML; zero-upload ID prep fits closely. |
| 3 | UW–Green Bay ID Services | `200` | **Qualified (Manual Review)** | Direct email `universityid@uwgb.edu` observed in HTML; relevant to student upload help. |
| 4 | SMU MyID Photo Services | `200` | **Qualified (Manual Review)** | Direct email `idcard@smu.edu` observed in HTML; clear privacy/KB fit. |
| 5 | USM Student ID Upload | `200` | **Qualified (Manual Review)** | Public ID card instructions page (`usm.edu`); fits troubleshooting guide. |
| 6 | UMBC Campus Card Upload | `200` | **Qualified (Manual Review)** | Public upload instructions page (`campuscard.umbc.edu`). |
| 7 | `pluja/awesome-privacy` | `200` | **DISQUALIFIED** | `misc/Contributing.md` (`200`) strictly requires public buildable open-source / source-available repo + established longevity; ImageReshaper source repo is private. |
| 8 | `anondotli/awesome-privacy-tools` | `200` | **Deferred (Open-Source Check)** | List prioritizes open-source tools (`LICENSE`/CONTRIBUTING); do not submit PR while source repo is private. |
| 9 | DEV Community EXIF/GPS post | `200` | **Hold (Low Priority)** | Public article is relevant, but owner must verify domain maturity and avoid uninvited promotional comments. |
| 10 | CSS-Tricks (Geoff Graham) | `200` | **Deferred (Post-Traction)** | Cold editorial pitch (`geoff@css-tricks.com` verified) should wait until benchmark methodology earns organic citations/stability. |
| 11 | Smashing Magazine | `200` | **Deferred (Post-Traction)** | Senior web-perf editorial pitch premature before organic maturity. |
| 12 | Digital Photography School | `200` | **Deferred (Post-Traction)** | High editorial bar; wait until `/image-dimensions-calculator` & print guides have Search Console traction. |

---

## Part 1 — Qualified Outreach Prospects (Workstream D)

All 12 candidate pages below were checked via HTTP requests (`HTTP 200`) during Stage 3 planning. Contact emails listed were observed directly on public HTML pages; where a public site uses a GitHub repository or web form instead of a published email, the exact public repository/page channel is noted.

### A. University Card & Student Application Resource Pages (iPhone HEIC + Exact Pixel/KB Help)

#### 1. Purdue University — Card Photo Submission
- **Website & Page:** https://www.purdue.edu/treasurer/finance/card/submit-photo/
- **Audience:** Incoming college students submitting official university ID photos (frequently uploaded from iPhones as HEIC or oversized phone JPEGs)
- **Why ImageReshaper Adds Value:** Students struggle with unsupported HEIC phone photos and strict pixel/size requirements without wanting to upload ID photos to ad-heavy third-party servers.
- **Destination URL:** https://imagereshaper.com/heic-to-jpg (and `/image-resizer` or approved `/application-photo-studio`)
- **Public Contact Channel:** Card Services department contact link on `purdue.edu/treasurer/finance/card/` (public institutional page)
- **Outreach Draft:**
  > Subject: No-upload browser photo tool note for Purdue student ID photo submissions
  >
  > Hello Purdue Card Services Team,
  >
  > I noticed your student ID photo submission instructions on `purdue.edu/treasurer/finance/card/submit-photo/`. Because many incoming students run into `.heic` iPhone defaults or file-size limits when submitting online, we built ImageReshaper (`https://imagereshaper.com/heic-to-jpg`), a free tool that converts HEIC to JPG and resizes images entirely inside the student's browser with zero server uploads.
  >
  > If you maintain a list of student self-help links for resizing or converting photos locally, I'd be glad if you considered evaluating it. No response needed if your page links strictly to university-hosted software.
  >
  > Best regards,  
  > ImageReshaper (`hello@imagereshaper.com`)

#### 2. University of Louisville — Cardinal Card Online Photo Submission
- **Website & Page:** https://louisville.edu/about/departments/cardinal-card/get-cardinal-card/cardinal-card-online-photo-submission
- **Audience:** University students and staff uploading campus ID card portraits
- **Why ImageReshaper Adds Value:** Provides local cropping, resizing, and JPEG sizing without transmitting student face photos over external servers.
- **Destination URL:** https://imagereshaper.com/guides/passport-photo-size-requirements
- **Public Contact Channel:** `cardinalcard@louisville.edu` (listed directly on the public photo submission page)
- **Outreach Draft:**
  > Subject: Resource note for Cardinal Card photo preparation (browser-only, no uploads)
  >
  > Hello Cardinal Card Office,
  >
  > Your online photo submission page clearly outlines how students should frame and format their portraits. For students who need to convert iPhone photos or adjust dimensions on their own device without uploading personal portraits to third-party servers, we maintain a concise browser-only guide and resizer at `https://imagereshaper.com/image-resizer`.
  >
  > Thank you for taking a look if you ever refresh student self-service resources.
  >
  > Best regards,  
  > ImageReshaper (`hello@imagereshaper.com`)

#### 3. University of Wisconsin–Green Bay — Submit ID Photo
- **Website & Page:** https://www.uwgb.edu/union/id-services/submit-id-photo/
- **Audience:** UWGB students formatting campus ID photos online
- **Why ImageReshaper Adds Value:** Helps students resize portrait photos locally and avoid common `.heic` / file-cap upload errors.
- **Destination URL:** https://imagereshaper.com/image-resizer
- **Public Contact Channel:** `universityid@uwgb.edu` (listed on public ID services page)
- **Outreach Draft:**
  > Subject: Browser-only photo resizing option for UWGB student ID uploads
  >
  > Hello UWGB ID Services Team,
  >
  > Students submitting campus ID photos from mobile devices often hit format or resolution mismatches. We run ImageReshaper (`https://imagereshaper.com/image-resizer`), where every crop and resize runs locally in the user's browser so identity photos never leave their device.
  >
  > Sharing in case it is useful for students who ask how to adjust dimensions locally before uploading.
  >
  > Best regards,  
  > ImageReshaper (`hello@imagereshaper.com`)

#### 4. Southern Methodist University (SMU) — MyID Photo Services
- **Website & Page:** https://www.smu.edu/businessfinance/campusservices/parkingandidcardservices/id-card-services/myid
- **Audience:** SMU students and faculty submitting MyID digital portraits
- **Why ImageReshaper Adds Value:** Eliminates privacy risk for student ID portraits while solving JPEG conversion and KB/pixel limits.
- **Destination URL:** https://imagereshaper.com/compress-to-100kb
- **Public Contact Channel:** `idcard@smu.edu` (listed on public SMU ID Card Services page)
- **Outreach Draft:**
  > Subject: Zero-upload photo formatting reference for MyID applicants
  >
  > Hello SMU ID Card Services,
  >
  > I reviewed your MyID photo guidelines on `smu.edu`. For applicants struggling with oversized phone JPEGs or HEIC files, ImageReshaper (`https://imagereshaper.com/compress-to-100kb`) compresses and resizes photos inside the browser without uploading files to external servers.
  >
  > Please feel free to ignore if you only reference internal campus tools.
  >
  > Best regards,  
  > ImageReshaper (`hello@imagereshaper.com`)

#### 5. University of Southern Mississippi — Student ID Photo Upload
- **Website & Page:** https://www.usm.edu/photo-and-information-center/student-id-upload.php
- **Audience:** USM students submitting student ID portraits online
- **Why ImageReshaper Adds Value:** Helps students check exact dimensions and strip unneeded camera EXIF metadata locally before portal upload.
- **Destination URL:** https://imagereshaper.com/guides/image-upload-errors
- **Public Contact Channel:** Public Photo and Information Center contact page on `usm.edu`
- **Outreach Draft:**
  > Subject: Student troubleshooting resource for campus ID photo uploads
  >
  > Hello USM Photo & Information Center,
  >
  > Your student ID upload page helps students get formatting right before submission. We published a practical browser-only troubleshooting guide (`https://imagereshaper.com/guides/image-upload-errors`) covering dimension locks, HEIC conversion, and file-size caps—with all processing staying on the student's device.
  >
  > Sharing as a quick reference in case students write in with upload errors.
  >
  > Best regards,  
  > ImageReshaper (`hello@imagereshaper.com`)

#### 6. UMBC Campus Card — Online Photo Upload
- **Website & Page:** https://campuscard.umbc.edu/photo-upload/
- **Audience:** UMBC students submitting card portraits remotely
- **Why ImageReshaper Adds Value:** Converts HEIC photos and crops/sizes portraits without third-party uploads.
- **Destination URL:** https://imagereshaper.com/image-cropper
- **Public Contact Channel:** Public Campus Card contact form on `campuscard.umbc.edu`
- **Outreach Draft:**
  > Subject: Local-only browser tool for student ID photo prep
  >
  > Hello UMBC Campus Card Team,
  >
  > If students occasionally ask how to convert iPhone HEIC portraits or resize a photo cleanly before using your upload portal, ImageReshaper (`https://imagereshaper.com/heic-to-jpg`) processes everything locally in Chrome or Safari without storing or uploading the photo.
  >
  > Best regards,  
  > ImageReshaper (`hello@imagereshaper.com`)

---

### B. Privacy & Metadata Removal Directories and Guides

#### 7. `pluja/awesome-privacy` (GitHub Directory)
- **Website & Page:** https://github.com/pluja/awesome-privacy
- **Audience:** Privacy-conscious developers, journalists, and everyday users seeking non-tracking web utilities
- **Why ImageReshaper Adds Value:** Pure client-side image toolkit (no server uploads, zero analytics/ads until consent, explicit EXIF/GPS metadata removal guide + verification steps).
- **Destination URL:** https://imagereshaper.com/remove-image-metadata
- **Public Contact Channel:** GitHub Pull Request / Issue matching the repository's `CONTRIBUTING.md` guidelines (open-source listing review — note open-source requirement check first!)
- **Outreach Draft:**
  > PR / Issue check: Before opening a PR, verify whether `awesome-privacy` accepts closed-source zero-upload SaaS tools or requires MIT/GPL source visibility; if closed-source zero-upload web apps are excluded by `CONTRIBUTING.md`, skip without submitting.

#### 8. `anondotli/awesome-privacy-tools` (GitHub Directory)
- **Website & Page:** https://github.com/anondotli/awesome-privacy-tools
- **Audience:** Security and OSINT-aware users looking for browser utilities to scrub photo metadata
- **Why ImageReshaper Adds Value:** Browser Canvas re-encoding strips EXIF/GPS/camera tags cleanly without installing CLI tools, paired with `/guides/how-to-verify-image-metadata-is-removed`.
- **Destination URL:** https://imagereshaper.com/guides/how-to-verify-image-metadata-is-removed
- **Public Contact Channel:** GitHub Issues / PR per repository rules
- **Outreach Draft:**
  > Issue note: Include reproducible verification steps showing Chrome/macOS/Windows inspector checks confirming EXIF and GPS tags are absent after browser re-encoding, and link directly to the privacy policy (`https://imagereshaper.com/privacy`).

#### 9. DEV Community — GPS & EXIF Removal Guide
- **Website & Page:** https://dev.to/aniruddhaadak/how-to-remove-gps-and-exif-data-from-photos-before-you-share-them-free-no-upload-gla
- **Audience:** Developers and privacy-minded readers looking for client-side metadata removal walkthroughs
- **Why ImageReshaper Adds Value:** Complements the article with verification instructions (`how-to-verify-image-metadata-is-removed`) and our published Chrome vs. WebKit Canvas encoder research.
- **Destination URL:** https://imagereshaper.com/guides/how-to-verify-image-metadata-is-removed
- **Public Contact Channel:** Public DEV post discussion / author profile message
- **Outreach Draft:**
  > Comment / note: Thank you for highlighting why client-side processing protects location privacy. Readers who want to double-check that tags actually disappeared on Windows, macOS Preview, or iOS Files may also find this short inspection checklist helpful alongside a zero-upload metadata stripper (`https://imagereshaper.com/guides/how-to-verify-image-metadata-is-removed`).

---

### C. Web Performance, Developer Utilities & Printing References

#### 10. CSS-Tricks — Base64 / SVG Editorial Reference
- **Website & Page:** https://css-tricks.com/probably-dont-base64-svg/
- **Audience:** Frontend developers evaluating when Base64 data URIs help vs bloat bundles
- **Why ImageReshaper Adds Value:** Honest `image-to-base64` utility noting the ~33% size overhead and when to avoid encoding large assets, plus published cross-browser Canvas encoder benchmark data (`cross-browser-benchmark-2026.csv`).
- **Destination URL:** https://imagereshaper.com/guides/browser-image-compression-benchmark
- **Public Contact Channel:** `geoff@css-tricks.com` (public editorial email found in site metadata / author bio)
- **Outreach Draft:**
  > Subject: Cross-browser Canvas JPEG/WebP benchmark data (Chrome vs. WebKit)
  >
  > Hi Geoff,
  >
  > I'm writing from ImageReshaper. We recently published an empirical benchmark comparing Chrome 159 and WebKit 27.2 `canvas.toBlob` encoders across identical lossless fixtures—documenting up to 2.86× JPEG size variance at identical quality sliders, WebKit PNG fallback behavior on `image/webp`, and downloadable CSV/JSON data (`https://imagereshaper.com/guides/browser-image-compression-benchmark`).
  >
  > Sharing in case it is relevant background for any future frontend image or Data URI coverage.
  >
  > Best regards,  
  > ImageReshaper (`hello@imagereshaper.com`)

#### 11. Smashing Magazine — Modern Image Formats Reference
- **Website & Page:** https://www.smashingmagazine.com/2021/09/modern-image-formats-avif-webp/
- **Audience:** Web performance engineers choosing JPEG, PNG, and WebP tradeoffs
- **Why ImageReshaper Adds Value:** Original Chrome vs WebKit benchmark showing exact CPU cost (`~3–5×` slower WebP encode vs JPEG) and noise entropy reversal (where WebP grows larger than JPEG on high-frequency grain).
- **Destination URL:** https://imagereshaper.com/guides/browser-image-compression-benchmark
- **Public Contact Channel:** Smashing Magazine public contact / editorial page (`smashingmagazine.com/contact/`)
- **Outreach Draft:**
  > Subject: Browser Canvas encoder benchmark note (WebP high-entropy noise & WebKit fallback)
  >
  > Hello Smashing Editorial Team,
  >
  > While readers apply modern image-format guidance locally in web tools, browser `canvas.toBlob` encoders behave very differently from CLI `cwebp`/`mozjpeg`. We published a small reproducible Chrome 159 vs. WebKit 27.2 dataset showing both WebP encode latency tradeoffs and fixed-KB edge cases (`https://imagereshaper.com/guides/browser-image-compression-benchmark`).
  >
  > Sharing as a technical reference with downloadable CSV/JSON results.
  >
  > Best regards,  
  > ImageReshaper (`hello@imagereshaper.com`)

#### 12. Digital Photography School — Print Sizing Reference
- **Website & Page:** https://digital-photography-school.com/stitching-images-for-larger-prints/
- **Audience:** Photographers converting camera pixel counts to physical print inches/mm at 300 PPI
- **Why ImageReshaper Adds Value:** Concise pixel-to-DPI print explanation paired with exact official passport/visa digital vs print distinctions (`35 × 45 mm` -> `413 × 531 px` math vs portal minimums like `600 × 750 px` UK / `630 × 810 px` India ICAO).
- **Destination URL:** https://imagereshaper.com/guides/passport-photo-size-requirements
- **Public Contact Channel:** Public editorial contact page on `digital-photography-school.com`
- **Outreach Draft:**
  > Subject: Print DPI vs. official digital passport size distinctions guide
  >
  > Hello Digital Photography School Editorial Team,
  >
  > Many readers applying your PPI print formulas to home passport photos assume 35 × 45 mm at 300 DPI always equals 413 × 531 px online, even though UK, US, and Indian digital portals enforce larger minimums (`600 × 750` or `630 × 810` px) and strict no-crop rules. We updated a verified reference linking directly to primary government specs alongside a zero-upload resizer (`https://imagereshaper.com/guides/passport-photo-size-requirements`).
  >
  > Best regards,  
  > ImageReshaper (`hello@imagereshaper.com`)

---

## Part 2 — Growth Measurement Plan (Workstream E)

### Baseline Archive & Cadence
- **Baseline State:** At current launch maturity (post-Cloudflare cutover `2026-12-16`), Google Search Console API data and historical click/impression baselines remain owner-only and unexported (`SEARCH_CONSOLE_CHECKLIST.md`). Export and archive the initial CSV snapshots (`Queries`, `Pages`, `Countries`, `Devices`, and `Indexing → Pages`) from Google Search Console immediately before merging any Stage 3 updates.
- **Review Cadence:** Review Search Console metrics strictly at **28-day intervals** against the prior 28-day window and archived baseline, then evaluate durable directional trajectories over **3 to 6 months**.
- **Low-Volume Statistical Discipline:**
  - Do **not** declare a page or feature successful or failed from 30 or 60 days of small sample sizes (e.g., dozens of impressions where a single ranking fluctuation or seasonal exam calendar swings CTR wildly).
  - Do **not** assume any fixed Google ranking timeline.

### Core Search Console & Analytics Metrics Tracked Each 28-Day Cycle

| Metric | Primary Question Answered | Action Threshold / Decision Rule |
| --- | --- | --- |
| **Non-branded impressions & clicks** | Are organic discovery queries (`compress to 100kb`, `passport photo size`, `strip exif`) growing independent of direct brand lookups? | Track total non-branded queries separately from `imagereshaper` lookups. |
| **Indexed vs. non-indexed page counts** | Are newly consolidated tools and guides indexed (`Indexed`) or stuck in `Crawled - currently not indexed`? | Inspect canonicals and internal links only when routes stay unindexed across multiple crawl cycles. |
| **Landing page performance & query-to-page alignment** | Does a landing page rank for its intended query (e.g., `/guides/browser-image-compression-benchmark` ranking for compression reliability queries rather than cannibalizing `/compress-to-100kb`)? | Refine headings/metadata if the wrong page ranks, instead of creating duplicate keyword pages. |
| **Average position & CTR** | Are high-impression pages (`position <= 15`) failing to earn clicks due to unclear titles or meta descriptions? | Test factual title/meta improvements; never add clickbait promises. |
| **New queries & country opportunities** | Which countries and document workflows drive genuine queries (e.g., US, UK, India, Canada ID specs)? | Only add an additional country guide or preset after real Search Console query demand validates it AND primary official rules are approved. |
| **Referral traffic (once consent + GA4 active)** | Do outreach prospects or benchmark links send qualified visitors who complete local conversions (`processing_completed` -> `download_clicked`)? | Evaluate referral quality by real tool usage rather than raw referral session count. |
