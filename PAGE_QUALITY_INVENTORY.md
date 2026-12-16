# Page Quality Inventory

Inventory of all indexable routes in the post-remediation sitemap (45 routes total: 42 existing + 3 new experiment-backed guides). Search Console metrics (impressions, clicks, queries, Google-selected canonical) are marked **Unavailable locally** pending owner inspection.

## Core & Utility Pages

| Route | Primary Search Intent | Functionality | HTTP | Canonical / Indexability | Unique Value & Accuracy | Internal Links | Action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | Brand & general online image converter/tools | Full `ImageConverterTool` + task nav | 200 | Self / `index, follow` | High; clearly explains local processing & limits | Links to tools, guides, privacy | **KEEP** |
| `/tools` | Browse all browser image tools | Grouped tool catalog (`ToolsByCategory`) | 200 | Self / `index, follow` | Good catalog hub; child landings nested cleanly | Links to all hubs & landings | **KEEP** |
| `/image-converter` | Generic image format converter | `ImageConverterTool` (JPG/PNG/WebP) | 200 | Self / `index, follow` | Clear usage, comparison, metadata notes, 8 FAQs | Related tools + guides | **KEEP** |
| `/image-compressor` | General image size compressor | `ImageCompressorTool` (% of bytes) | 200 | Self / `index, follow` | Honest byte-target explanation + 3 FAQs | Related compress/resize tools | **KEEP** |
| `/image-resizer` | Resize image to exact pixels | `ImageResizerTool` (Fit/Crop/Stretch) | 200 | Self / `index, follow` | Good; updated `ToolGuidance` links to measured examples | Related edit tools + guides | **IMPROVE** |
| `/image-cropper` | Crop image / social media sizes | `ImageCropperTool` + platform presets | 200 | Self / `index, follow` | Good presets & aspect-ratio vs resize explanation | Related edit tools | **KEEP** |
| `/image-rotate` | Rotate 90/180/270 or flip image | `ImageRotateTool` | 200 | Self / `index, follow` | Thorough EXIF orientation & quality explanation | Related edit tools | **KEEP** |
| `/remove-image-metadata` | Strip EXIF/GPS from photos | `RemoveMetadataTool` | 200 | Self / `index, follow` | Strong EXIF privacy copy + added `ToolGuidance` links | Related tools + EXIF guides | **IMPROVE** |
| `/heic-to-jpg` | Convert iPhone HEIC/HEIF photos | `HeicConverterTool` (`heic-to` WASM) | 200 | Self / `index, follow` | Deep format/iPhone guidance, 6 FAQs, LGPL link | Related tools + `/licenses` | **KEEP** |
| `/image-to-base64` | Encode image to Base64 data URL | `ImageToBase64Tool` | 200 | Self / `index, follow` | Good prose; expanded from 1 FAQ to 3 FAQs | Related export/metadata tools | **IMPROVE** |
| `/favicon-generator` | Generate favicon.ico & PNG icons | `FaviconGeneratorTool` (16/32/48/180) | 200 | Self / `index, follow` | Fixed 192/512 contradiction in `hubs.ts`; expanded 1→4 FAQs | Related tools + favicon guide | **IMPROVE** |

## Focused Format & Target-Size Landings (Closely Reviewed)

Shared React engines are retained where user intent, defaults, format constraints, and troubleshooting differ meaningfully:

| Route | Primary Search Intent | Shared Engine & Distinction | HTTP | Unique Value & Fix Applied | Similarity Note | Action |
| --- | --- | --- | --- | --- | --- | --- |
| `/compress-to-100kb` | Portal/passport 100 KB byte cap | `TargetCompressorTool` (`100_000` B) | 200 | Fixed "JPG or WebP" input wording; added measured 100 KB vs 600×400 resize trade-off; 1→4 FAQs | Shares widget with `/compress-to-200kb`, distinct portal cap & guidance | **IMPROVE** |
| `/compress-to-200kb` | Email/profile/CMS 200 KB cap | `TargetCompressorTool` (`200_000` B) | 200 | Expanded from 2 thin paragraphs + 1 FAQ to measured 200 KB result (193,521 B @ Q28), PNG notes, 4 FAQs | Distinct 200 KB search intent; retained with real differentiation | **IMPROVE** |
| `/compress-jpg` | Shrink JPEG by target % | `ImageCompressorTool` (`lockedInput="jpeg"`) | 200 | Added measured Q75/Q50 reductions & re-compression advice | Shares UI with compressor, locked JPEG flow | **IMPROVE** |
| `/compress-png` | Shrink heavy PNG screenshots | `ImageCompressorTool` (`lockedInput="png"`) | 200 | Added measured PNG→JPG/WebP byte drops & alpha trade-off | Distinct lossless-to-lossy explanation | **IMPROVE** |
| `/compress-webp` | Reduce WebP file bytes | `ImageCompressorTool` (`lockedInput="webp"`) | 200 | Clarified still-image scope, alpha handling & quality check | Distinct WebP compression intent | **IMPROVE** |
| `/jpg-to-png` | Convert JPG to lossless PNG | `ImageConverterTool` (`jpeg→png`) | 200 | Added measured size growth example, steps, limits | Distinct pair intent | **IMPROVE** |
| `/png-to-jpg` | Convert PNG to compatible JPG | `ImageConverterTool` (`png→jpeg`) | 200 | Fixed white-only FAQ error; added JPG vs WebP decision table | Distinct pair intent + transparency picker | **IMPROVE** |
| `/jpg-to-webp` | Convert JPG to smaller WebP | `ImageConverterTool` (`jpeg→webp`) | 200 | Added measured graphic vs noise comparison | Distinct pair intent | **IMPROVE** |
| `/webp-to-jpg` | Open WebP in JPG-only apps | `ImageConverterTool` (`webp→jpeg`) | 200 | Expanded 1 thin section + 2 FAQs to full guidance + 4 FAQs | Previously weakest pair page | **IMPROVE** |
| `/png-to-webp` | Convert PNG to transparent WebP | `ImageConverterTool` (`png→webp`) | 200 | Added measured 77.6% reduction figure & alpha guidance | Distinct pair intent | **IMPROVE** |
| `/webp-to-png` | Convert WebP to lossless PNG | `ImageConverterTool` (`webp→png`) | 200 | Expanded 1 thin section + 2 FAQs to 2 sections + 4 FAQs | Previously thin; clarified animated WebP limit | **IMPROVE** |

## Guides & Trust Pages

| Route | Intent / Role | Unique Value & Changes | Action |
| --- | --- | --- | --- |
| `/guides` | Editorial index | Organized into 5 logical categories (`Compression`, `Image conversion`, `Resizing and dimensions`, `Privacy`, `Practical troubleshooting`) | **IMPROVE** |
| `/guides/*` (13 existing) | Educational walkthroughs | Kept all 13; expanded `MeasuredExamples` metrics (% reduction) and refreshed `2026-12-16` measurements | **KEEP / IMPROVE** |
| `/guides/when-resizing-beats-lowering-quality` | Resize vs quality compression | New guide backed by Chromium Q90/Q75/Q50/Q25 vs 600×400 Q80 experiment | **NEW (KEEP)** |
| `/guides/why-converting-png-to-jpg-changes-transparency` | PNG→JPG alpha behavior | New guide backed by `transparent.png` → JPG/WebP/blue-fill fixture | **NEW (KEEP)** |
| `/guides/how-to-verify-image-metadata-is-removed` | Confirm EXIF/GPS removal | New guide backed by `orientation.jpg` → `orientation-cleaned.jpg` fixture + OS inspection steps | **NEW (KEEP)** |
| `/about` | Publisher transparency & methodology | Added testing methodology, accuracy rules, and bug-reporting instructions without invented names/addresses | **IMPROVE** |
| `/contact` | Support & bug reporting | Expanded from ~89 words to actionable bug-report & privacy guidance | **IMPROVE** |
| `/privacy`, `/terms`, `/do-not-sell`, `/licenses` | Legal, privacy, CCPA, LGPL | Accurate and aligned with current code and disabled ad/analytics flags | **KEEP** |

*Excluded from sitemap / `noindex`:* Unknown URLs (`app/not-found.tsx` returns HTTP 404 + `noindex`, and no longer inherits root canonical). 301 aliases (`/compress-image`, `/resize-image`, etc.) are retained in `next.config.ts` and excluded from `sitemap.xml`.
