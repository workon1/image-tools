import type { ContentSection } from "@/content/types";

export const conversionPairContent: Record<string, ContentSection[]> = {
  "jpg-to-png": [
    {
      heading: "When JPG to PNG is the right move",
      paragraphs: [
        "Convert JPG to PNG when you need a lossless working file, when you plan to edit the image further without stacking JPEG artifacts, or when a pipeline expects PNG input. PNG will not restore detail that JPEG already discarded—once fine texture is gone, no container can recreate it. What you gain is a stable pixel grid that does not degrade on repeated saves.",
        "Designers often convert a photo to PNG before cutting out a subject or adding a transparent background in another editor. Converting a JPG to PNG does not automatically create transparency (the photo remains an opaque rectangle), but PNG provides the alpha channel your editor needs.",
      ],
    },
    {
      heading: "File size expectations",
      paragraphs: [
        "A PNG exported from a photograph or noisy texture is usually several times larger than the original JPG. In our measured Chromium fixture test on a 1200 × 800 synthetic texture, the JPG at 80% quality was 463,140 bytes while the lossless PNG was 2,457,363 bytes. If your goal is a smaller upload, keep JPG or switch to WebP instead.",
      ],
      bullets: [
        "Good for: editing intermediates, print prep, archiving frames without further JPEG loss.",
        "Poor for: email attachments and strict byte caps—compress or use WebP instead.",
      ],
    },
    {
      heading: "Steps and limits",
      steps: [
        "Select up to 10 JPG files (each up to 20 MB, 8192 px per side, 25 megapixels).",
        "Click Convert to PNG to decode and re-encode locally in your browser.",
        "Download the PNG file. Note that EXIF metadata such as GPS tags is not copied across the canvas.",
      ],
      paragraphs: [],
    },
  ],
  "png-to-jpg": [
    {
      heading: "Why convert PNG to JPG",
      paragraphs: [
        "PNG screenshots and exports are often large because every pixel is preserved losslessly. JPG is usually much smaller for photographs and gradients, which helps with blogs, email attachments, and upload forms that reject multi-megabyte PNGs. In our Chromium fixture comparison on a 1200 × 800 textured graphic, converting from PNG (2,457,363 bytes) to JPG at 80% quality reduced the file to 463,140 bytes (81.2% smaller).",
        "The key trade-off is transparency: JPG does not support an alpha channel. Transparent areas are filled with the background color you pick in the tool (white by default). If you need a small file that keeps transparency, use PNG to WebP instead.",
      ],
    },
    {
      heading: "Picking a quality setting",
      paragraphs: [
        "Quality around 80% is a reliable default for photos: compression artifacts are rarely noticeable while file size drops sharply. Lower quality helps when meeting strict upload caps; higher quality preserves sharper text or UI details. Avoid repeatedly re-saving the same JPG—keep your PNG master and export JPG once.",
      ],
      table: {
        caption: "Choosing between JPG and WebP when shrinking a PNG",
        columns: ["Requirement", "Recommended output", "Why"],
        rows: [
          [
            "Universal form / print / email compatibility",
            "JPG",
            "Accepted by virtually every portal and legacy viewer",
          ],
          [
            "Keep transparent background at smaller size",
            "WebP",
            "Supports alpha channel while compressing smaller than PNG",
          ],
          ["Lossless pixel archive", "Keep PNG", "Avoids any lossy compression artifacts"],
        ],
      },
    },
  ],
  "jpg-to-webp": [
    {
      heading: "Why websites convert JPG to WebP",
      paragraphs: [
        "WebP often delivers comparable perceived quality to JPG at smaller byte sizes, especially on clean graphics, UI blends, and web assets. Converting JPGs to WebP locally lets you inspect file size and visual sharpness before uploading assets to a CMS or static site.",
        "In our measured browser test on a flat graphic, WebP at 80% quality dropped to 8,442 bytes versus 22,329 bytes for JPG, while on heavy synthetic noise JPG (463,140 bytes) and WebP (472,872 bytes) were close. Always compare both on your actual image.",
      ],
    },
    {
      heading: "Compatibility and fallback",
      paragraphs: [
        "Modern Chrome, Edge, Firefox, and Safari decode WebP reliably. Friction mostly comes from older desktop editors, print drivers, or strict government upload portals. If a recipient cannot open WebP, keep a JPG copy or convert back with WebP to JPG.",
        "If your browser cannot encode WebP natively, the tool displays a clear error instead of silently uploading your photo to a server.",
      ],
    },
  ],
  "webp-to-jpg": [
    {
      heading: "Opening WebP where JPG is required",
      paragraphs: [
        "Many images saved from modern websites arrive as .webp, which older desktop viewers, printers, learning portals, and government forms may refuse. This tool decodes the WebP in your browser and writes a standard JPG on your device—no software install and no server upload.",
        "If the source WebP contains transparent areas, remember that JPG has no alpha channel. Transparent pixels are filled with your chosen background color (white by default). If you need to keep transparency, convert WebP to PNG instead.",
      ],
    },
    {
      heading: "Quality and file-size expectations",
      paragraphs: [
        "Because WebP is frequently lossy already, saving to JPG introduces a second lossy encode. Start at 80–90% quality to avoid visible softness around edges and text, and expect the JPG to be somewhat larger than the source WebP. If you plan to edit the image further rather than upload it directly, export lossless PNG first.",
      ],
      bullets: [
        "Input limit: WebP up to 20 MB, 8192 px per side, 25 megapixels.",
        "Batch limit: up to 10 files selected at once, converted and downloaded one at a time.",
        "Privacy: re-encoding drops embedded metadata and never leaves your browser tab.",
      ],
    },
  ],
  "png-to-webp": [
    {
      heading: "Shrinking PNG graphics for the web",
      paragraphs: [
        "UI screenshots, illustrations, and transparent graphics saved as PNG are crisp but heavy. WebP preserves sharp edges and transparency while reducing transfer bytes. In our measured Chromium test on a 1200 × 800 transparent graphic (38,158 bytes as PNG), WebP at 80% quality produced an 8,554-byte file—a 77.6% reduction while keeping the alpha channel.",
        "Keep the original PNG in source control if you need a lossless master, and publish WebP on your website when your audience uses modern browsers.",
      ],
    },
    {
      heading: "Transparency and scope",
      paragraphs: [
        "Unlike JPG, WebP supports per-pixel alpha transparency. Spot-check the converted image against both light and dark page backgrounds to verify anti-aliased edges. Animated WebP is outside the scope of this still-image tool.",
      ],
    },
  ],
  "webp-to-png": [
    {
      heading: "WebP to PNG for editing and transparency",
      paragraphs: [
        "When an editor, print workflow, or enterprise app rejects WebP, PNG is the standard lossless fallback. Because both WebP and PNG support transparency, converting WebP to PNG preserves transparent backgrounds cleanly without flattening them onto white.",
        "In our measured 1200 × 800 transparent graphic fixture, the 80% WebP was 8,554 bytes while the lossless PNG was 38,158 bytes. Expect the output PNG to be noticeably larger than the source WebP—that is the normal cost of lossless storage.",
      ],
    },
    {
      heading: "When to choose JPG instead",
      paragraphs: [
        "If the image is an opaque photograph and you need a smaller file rather than a lossless copy, convert WebP to JPG instead. Choose PNG when you need transparency preserved, sharp text edges without new JPEG artifacts, or a lossless file for further editing.",
      ],
      bullets: [
        "Still images only: animated WebP files export as a single frame.",
        "EXIF and metadata from the WebP are not carried across the canvas.",
      ],
    },
  ],
};

export const compressPageContent: Record<string, ContentSection[]> = {
  "compress-to-100kb": [
    {
      heading: "Why 100 KB is a strict portal limit",
      paragraphs: [
        "Passport portals, university admissions, visa forms, and HR systems frequently cap photo uploads at 100 KB (either 100,000 bytes or 102,400 bytes). A typical smartphone camera photo is several megabytes, so lowering quality alone often is not enough.",
        "This tool targets 100,000 bytes (which also passes 102,400-byte checks) using a bounded binary search across quality levels, then gradually steps down pixel dimensions only if quality reduction cannot reach 100 KB. If the image still cannot fit, it reports a clear failure rather than giving you an oversized file.",
      ],
    },
    {
      heading: "Measured trade-off: quality vs. resizing first",
      paragraphs: [
        "In our Chromium benchmark on a 733,759-byte 1200 × 800 synthetic texture JPG, hitting 100 KB at full dimensions required dropping quality to 15% (99,526 bytes, 86.4% smaller), which softened fine detail. By contrast, resizing the same image to 600 × 400 first at 80% quality yielded 85,761 bytes with much cleaner edges.",
        "Before compressing, check whether your form also enforces minimum pixel dimensions (for example 400 × 400). If the output dimensions drop below that minimum, use the Image Resizer or Image Cropper first so you control the exact pixel size.",
      ],
    },
    {
      heading: "Supported inputs and transparency",
      paragraphs: [
        "You can select JPG, PNG, or WebP files (up to 20 MB, 8192 px per side, 25 MP). Because lossless PNG cannot reliably shrink to 100 KB on photographs, PNG inputs are converted to JPG or WebP. Choose WebP if you need to retain transparency and the portal accepts WebP; JPG fills transparent pixels with white.",
      ],
    },
  ],
  "compress-to-200kb": [
    {
      heading: "When a 200 KB limit is the right target",
      paragraphs: [
        "A 200 KB cap is common for email attachments, ticketing portals, job application avatars, and blog or marketplace uploads that need clearer detail than a 100 KB thumbnail allows. This page sets the target selector to 200,000 bytes (which also clears 204,800-byte binary KB limits) while keeping 100 KB and 500 KB options available in the dropdown.",
        "In our measured Chromium test on a 733,759-byte 1200 × 800 synthetic texture JPG, the bounded search reached 193,521 bytes (73.6% reduction) at quality 28 while preserving the original 1200 × 800 dimensions. Real-world photographs with smooth backgrounds often reach 200 KB at much higher quality settings (60–80%).",
      ],
    },
    {
      heading: "How the search works and what to check",
      paragraphs: [
        "The compressor decodes your image once in browser memory, searches JPG or WebP encoder quality between 10% and 100%, and only scales dimensions down in steps if even quality 10% exceeds 200 KB. If the file is already under 200 KB in the matching format, it is returned unchanged.",
        "Note on PNG inputs: because PNG is lossless, this tool writes JPG or WebP so the file can actually drop under 200 KB. Always open the downloaded file at 100% zoom to confirm text, signatures, or faces remain sharp before submitting.",
      ],
      bullets: [
        "Keep transparency: choose WebP output for PNG graphics with alpha.",
        "Need even smaller? Switch the dropdown to 100 KB or resize the long edge first.",
        "Privacy: no image bytes leave your browser tab.",
      ],
    },
  ],
  "compress-jpg": [
    {
      heading: "Compressing JPG by target size, not a blind slider",
      paragraphs: [
        "Most compressors give you an abstract quality number (like “quality 60”) and make you guess how many kilobytes will come out. Here the slider sets your target as a percentage of the original JPG size—50% aims for half the original bytes or less, 70% aims for 30% savings.",
        "The compressor searches JPEG (or optional WebP) encoding quality automatically and only reduces dimensions if quality alone cannot reach your percentage target.",
      ],
    },
    {
      heading: "Recommended starting percentages",
      paragraphs: [
        "For photos headed to websites or email, 50–70% usually cuts significant weight without obvious blocking. In our Chromium test on a 733,759-byte synthetic texture JPG, quality 75 reduced size by 42.4% (422,693 bytes) and quality 50 reduced size by 59.1% (300,430 bytes). If you need a hard cap like 100 KB or 200 KB, use the fixed-size tools instead.",
        "Because JPEG is lossy, avoid re-compressing the same downloaded JPG multiple times. Keep your original file and run one compression pass from that master.",
      ],
    },
  ],
  "compress-png": [
    {
      heading: "Preserving PNG by default — and how file size drops",
      paragraphs: [
        "PNG uses lossless compression, so every exact pixel and alpha channel is kept intact. Because lossless PNG has no quality slider, keeping PNG output reduces bytes automatically by stepping down pixel dimensions when needed to reach your percentage cap.",
        "If you must shrink bytes without reducing pixel width and height, you can explicitly switch the output selector to WebP (lossy encoding, preserves transparency) or JPG (lossy encoding, fills transparent pixels with your chosen background color). Converting to JPG or WebP never happens silently.",
      ],
    },
    {
      heading: "Benchmark context: lossless PNG vs. optional WebP/JPG",
      paragraphs: [
        "In our Chromium benchmark on a 1200 × 800 textured graphic, lossless PNG measured 2,457,363 bytes, whereas explicitly exporting to JPG at 80% quality dropped to 463,140 bytes (81.2% smaller). On a transparent 38,158-byte graphic PNG, explicitly switching to 80% WebP dropped to 8,554 bytes (77.6% smaller) while retaining transparency.",
      ],
    },
  ],
  "compress-webp": [
    {
      heading: "Tightening WebP files without guesswork",
      paragraphs: [
        "WebP is already an efficient format, but exports from cameras or design apps at high quality can still exceed a CMS or portal byte cap. This page starts from WebP and searches for a smaller WebP (or lets you switch output to JPG if the destination cannot open WebP).",
        "Set the slider to the percentage of original bytes you want to keep—for example, 60% on a 500 KB WebP targets 300 KB or less.",
      ],
    },
    {
      heading: "Quality and animation limits",
      paragraphs: [
        "Because lossy WebP re-encoding discards another layer of detail, inspect text edges and gradients after compression. Still images only are supported; multi-frame animated WebP files are exported as a single frame. Transparency is preserved when keeping WebP output, and flattened onto white if you switch to JPG.",
      ],
    },
  ],
};
