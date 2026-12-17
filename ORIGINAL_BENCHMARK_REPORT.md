# Original Cross-Browser Compression Benchmark Report

**Experiment Date:** 2026-12-16  
**Research Question:** *How reliably can browser-based image processing achieve exact file-size and dimension requirements across different browsers?*  
**Downloadable Datasets (Preview):**  
- [`public/examples/cross-browser-benchmark-2026.json`](file:///Users/dimpu/Desktop/Project/Image_tools/public/examples/cross-browser-benchmark-2026.json)  
- [`public/examples/cross-browser-benchmark-2026.csv`](file:///Users/dimpu/Desktop/Project/Image_tools/public/examples/cross-browser-benchmark-2026.csv)

---

## 1. Methodology & Reproducible Fixtures

Both **Google Chrome `159.0.8154.107`** (Blink / Skia `libjpeg-turbo` & `libwebp`) and **WebKit `27.2`** (Apple CoreGraphics / ImageIO via Playwright WebKit) executed the **exact same bundled production functions** (`renderImage`, `renderDecodedImage`, and `compressToMaxBytes`) on **identical lossless PNG source drawings** generated deterministically inside Canvas:

| Fixture ID | Dimensions | Source Type | Chrome PNG Size | WebKit PNG Size |
| --- | --- | --- | --- | --- |
| `photo_like_1200x800` | `1200 × 800` | Smooth linear + radial gradients with mild deterministic film grain (seed `1337`) | `1,907,403 B` | `1,685,599 B` |
| `high_entropy_1200x800` | `1200 × 800` | Full-frame LCG uncorrelated pixel noise (seed `42`) | `2,457,363 B` | `1,892,532 B` |
| `flat_graphic_1200x800` | `1200 × 800` | Flat UI banner (`#f4f2ed` / `#0f766e` + text) | `38,173 B` | `32,226 B` |
| `transparent_1200x800` | `1200 × 800` | Alpha transparent UI badge (`RGBA [0,0,0,0]` corner) | `38,158 B` | `30,890 B` |
| `portrait_sim_600x800` | `600 × 800` | Smooth synthetic headshot silhouette on `#f3f4f6` light grey | `19,396 B` | `23,074 B` |
| `signature_sim_600x200` | `600 × 200` | Bezier dark-ink signature on `#ede9df` off-white paper | `6,805 B` | `8,854 B` |

*Scope note:* Firefox (`159.0` Playwright Nightly) failed to launch cleanly in this environment (`browserType.launchPersistentContext` exit code 1) and is excluded rather than fabricated. Numbers below reflect deterministic synthetic fixtures on macOS ARM64; real camera photos vary with frequency detail and device encoders.

---

## 2. Key Empirical Findings

### Finding 1 — Identical `quality` yields up to 2.86× larger JPEGs on WebKit 27.2 than Chrome 159

| Fixture & Quality | Chrome 159 JPG | WebKit 27.2 JPG | WebKit vs Chrome | Chrome 159 WebP |
| --- | --- | --- | --- | --- |
| `photo_like_1200x800` `Q90` | `183,568 B` (`14.8 ms`) | `342,597 B` (`21.0 ms`) | **+86.6%** | `181,680 B` (`64.2 ms`) |
| `photo_like_1200x800` `Q50` | `27,040 B` (`11.9 ms`) | `77,444 B` (`13.0 ms`) | **+186.4%** | `11,800 B` (`37.5 ms`) |
| `photo_like_1200x800` `Q10` | `7,592 B` (`13.1 ms`) | `19,152 B` (`13.0 ms`) | **+152.3%** | `6,148 B` (`34.3 ms`) |
| `portrait_sim_600x800` `Q90` | `13,903 B` (`2.9 ms`) | `21,621 B` (`4.0 ms`) | **+55.5%** | `6,692 B` (`12.6 ms`) |
| `signature_sim_600x200` `Q50` | `3,956 B` (`1.1 ms`) | `5,839 B` (`1.0 ms`) | **+47.6%** | `2,456 B` (`3.6 ms`) |

**Why this matters:** Fixed quality sliders (such as "export at 80%") cannot reliably keep a user under an upload ceiling across browsers. Closed-loop binary search over `quality` is mandatory.

### Finding 2 — Fixed dimensions expose divergent browser encoder floors at 20 KB–100 KB

Testing binary search (`quality = 10..95`) at **locked pixel dimensions** (`20,000 B`, `50,000 B`, `100,000 B`, `200,000 B` decimal KB caps) revealed divergent encoder floors:

| Fixture & Format | Target Cap | Chrome Fixed-Dim Result | WebKit Fixed-Dim Result | Adaptive (`compressToMaxBytes`) Outcome |
| --- | --- | --- | --- | --- |
| `flat_graphic_1200x800` JPG | `20 KB` | **Pass at `1200×800`** | **Fail** (`min Q10 = 23,393 B`) | Chrome stays `1200×800`; WebKit downscales to **`984×656`** (`19,928 B`, Q35) |
| `transparent_1200x800` JPG | `20 KB` | **Pass at `1200×800`** | **Fail** (`min Q10 = 23,631 B`) | Chrome stays `1200×800`; WebKit downscales to **`984×656`** (`19,959 B`, Q34) |
| `high_entropy_1200x800` JPG | `100 KB` | **Pass at `1200×800`** | **Fail** (`min Q10 = 171,176 B`) | Chrome stays `1200×800`; WebKit downscales to **`984×656`** (`97,571 B`, Q21) |
| `high_entropy_1200x800` JPG | `20 KB` | **Fail** (`min Q10 = 64,405 B`) | **Fail** (`min Q10 = 171,176 B`) | Chrome downscales to **`807×538`** (`17,825 B`); WebKit drops to **`445×297`** (`19,998 B`) |
| `photo_like_1200x800` PNG | `20–200 KB` | **Fail** (`1,907,403 B`) | **Fail** (`1,685,599 B`) | PNG quality is ignored; lossless bytes cannot meet photo KB caps without switching format |

### Finding 3 — WebP availability & high-entropy noise inversion

- **WebKit `27.2` unsupported WebP encoding:** `canvas.toBlob("image/webp")` returns a PNG fallback instead of WebP across all 48 target tests and quality sweeps; ImageReshaper's `canvasToBlob` guard intercepts the MIME mismatch and fails cleanly with `format_unsupported_by_browser` rather than downloading PNG bytes as `.webp`.
- **Chrome `159` WebP CPU cost & noise limitation:** WebP beat JPEG by 40–56% on smooth gradients and transparent graphics (`8,554 B` vs `22,310 B` on `transparent_1200x800` Q80), **but** single-pass WebP encoding took `34.3–64.2 ms` on `1200×800` (`~3–5×` slower than JPEG `11.9–14.8 ms`). On uncorrelated `high_entropy_1200x800` noise, Chrome WebP could not meet even `200 KB` at `1200×800` (forcing downscaling to `984×656`, `198,500 B` in `614.1 ms`, and down to `365×244` over `43` attempts / `1,025.4 ms` for `20 KB`).

### Finding 4 — Transparency & PNG zlib trade-off

- `transparent_1200x800` corner RGBA `[0, 0, 0, 0]` was preserved verbatim in `PNG` (Chrome `38,158 B`, WebKit `30,890 B`) and Chrome `WebP` (`8,554 B`), while `JPG` flattened alpha to `[255, 255, 255, 255]` white background (Chrome `22,310 B`, WebKit `41,918 B`).
- While WebKit produced much larger JPEGs, WebKit's native PNG encoder compressed complex `1200×800` PNGs **11.6%–23.0% smaller** than Chrome Skia (`1,685,599 B` vs `1,907,403 B`).

---

## 3. Product Design Implications

1. **No browser encoder can satisfy every `width × height` + tiny KB combination on all engines:** Fixed-dimension forms (Workstream B Studio and Exact-Size Resizer) search `quality` without silent resizing, and distinguish provable contradictions (e.g. `min > max` or ceilings below valid container headers) from browser encoder limitations (`Q10` floor, `Q100` ceiling, or Canvas 32-bit RGBA PNG without indexed/palette optimization).
2. **Adaptive target compression (`compress-to-100kb`) trades pixels when needed:** Users targeting strict 20–100 KB caps on high-detail images under WebKit 27.2-equivalent JPEG floors may see dimension shrinkage sooner than Chrome 159 users. Results reflect synthetic Canvas fixtures on Chromium 159 and WebKit 27.2 on macOS ARM64; real photographs and other Safari versions differ.
3. **Always reject silent WebP→PNG Canvas fallbacks:** Explicitly blocking unsupported `canvas.toBlob` formats prevents broken uploads disguised with `.webp` extensions.
4. **PNG Compression Effectiveness Addendum (2026-12-17 Run B Check):** Browser `canvas.toBlob("image/png")` outputs lossless 32-bit RGBA PNG without palette quantization or OptiPNG entropy optimization. Re-encoding a compact `256 × 256` 8-bit palette checkerboard PNG (`412 B`) in Chrome Canvas grew it to `3,190 B` at full resolution (`+674%`), and `/compress-png` (`90%` -> `371 B` target) accurately reported `"We couldn’t get this image under 371 B"` instead of returning an oversized file. Keeping `.png` under a smaller byte cap relies strictly on downscaling pixel dimensions.
