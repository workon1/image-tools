import type { ContentSection } from "@/content/types";
export const practicalGuides: Record<string, ContentSection[]> = {
  "compress-image-to-100kb": [
    {
      heading: "Start with the exact limit",
      paragraphs: [
        "Use the target-size tool and choose 100 KB or 200 KB. These presets mean 100,000 and 200,000 bytes, which also fit under portals that interpret KB as 1,024 bytes. Read the portal’s format and minimum-dimension rules before reducing anything.",
        "The tool searches for a JPG or WebP result under the limit. It first changes encoder quality; if that is insufficient, it reduces dimensions. A failure message means it did not find a result within its bounded search, not that every possible compressor would fail.",
      ],
      steps: [
        "Open Compress to 100 KB and choose an image.",
        "Select the 100 KB, 200 KB or 500 KB preset and an accepted output format.",
        "Compress, then compare the original and result dimensions and file sizes.",
        "Open the downloaded file at actual size and check that important details remain legible.",
      ],
    },
    {
      heading: "Quality and dimensions are different constraints",
      paragraphs: [
        "A form may reject a 90 KB image that is too narrow. If the result is below the portal’s minimum dimensions, do not submit it; use a larger byte limit if permitted, crop unnecessary surroundings first, or start from a less detailed image.",
        "PNG does not have a Canvas quality slider equivalent to JPG. This target tool converts PNG input to JPG or WebP. JPG loses transparency; WebP can retain it. This is not lossless compression.",
        "If the original already fits and its format matches, the tool returns it unchanged. That also preserves its original metadata. Use Remove Image Metadata if you need a separate re-encoding step.",
      ],
    },
  ],
  "resizing-vs-compression": [
    {
      heading: "Resize changes pixels; compression changes encoding",
      paragraphs: [
        "Resize when an upload requires a width and height. Compress when it requires fewer bytes. You may need both: for example, a 400 × 400 image can still exceed a small file-size cap.",
        "Our generated graphic starts at 1200 × 800. The examples below resize it to an exact 400 × 400 canvas in three ways. Fit preserves the whole graphic and adds padding. Center crop fills the square by removing edges. Stretch changes proportions.",
      ],
    },
    {
      heading: "Choose a resize behavior deliberately",
      paragraphs: [
        "Lock ratio keeps the source proportions while you edit one dimension. Turn it off to set an exact rectangle, then choose Fit, Crop or Stretch. The square preset now defaults to Fit instead of silently distorting the subject.",
        "Padding is transparent in PNG and white in JPG. For a crop whose subject is not centered, use the interactive cropper first.",
      ],
      steps: [
        "Open Image Resizer and select your source.",
        "Set width and height; choose a named fit mode if the ratio changes.",
        "Resize and inspect the output dimensions.",
        "If the destination also has a byte cap, compress the resized file and check the dimensions again.",
      ],
    },
  ],
  "jpg-vs-png-vs-webp": [
    {
      heading: "Choose for the image and the destination",
      paragraphs: [
        "For photos, start by comparing JPG and WebP at a readable quality. For flat graphics or screenshots, compare PNG and WebP. For transparency, choose PNG or WebP: JPG always needs a background.",
        "The measured examples below use a synthetic textured raster, a flat graphic and a transparent graphic. The texture exercises a detailed encoder workload, but it is not a photograph and these figures are not a photo benchmark. Your own photo may behave very differently.",
      ],
    },
    {
      heading: "Run the comparison on your own file",
      paragraphs: [
        "A quality value of 80 is an encoder setting, not an 80% file-size promise. JPG and WebP do not interpret that number identically, and browser encoders may differ. PNG ignores the lossy quality setting.",
        "Converting an already compressed JPG to PNG prevents another lossy export but does not reconstruct missing detail. The PNG can be much larger.",
      ],
      steps: [
        "Open Image Converter and select your source.",
        "Choose PNG, JPG or WebP. For JPG, choose a background color for transparent areas.",
        "Convert and compare file size, edges, text and gradients at actual size.",
        "Download the format the receiving site accepts; do not just rename its extension.",
      ],
    },
  ],
  "blurry-after-resizing": [
    {
      heading: "Enlarging a small image cannot recover detail",
      paragraphs: [
        "If the original is 400 pixels wide and you enlarge it to 1200, the browser must interpolate new pixels. It cannot recover the detail of a 1200-pixel original. Start from a larger source when possible.",
        "Blur can also come from repeated JPG encoding, low quality, or displaying an image larger than its output dimensions. Stretching changes shapes; it is a different problem from blur.",
      ],
    },
    {
      heading: "Check the source, output and display separately",
      paragraphs: [
        "Our square examples below all have the same output dimensions. Their composition differs because Fit, Crop and Stretch solve different problems. Inspect them at actual size, not only in a scaled preview.",
        "For crisp text, prefer a clean PNG source and avoid repeated resizing. For photographs, inspect fine detail before choosing a lower-quality JPG or WebP.",
      ],
      steps: [
        "Open the original and confirm it is sharp before editing.",
        "In Image Resizer, use dimensions suited to the final display and preserve proportions.",
        "Avoid upscaling unless the destination requires it.",
        "Download once and compare at 100% zoom. Keep the original for another attempt.",
      ],
    },
  ],
  "image-size-for-website-speed": [
    {
      heading: "Send only the pixels your layout can use",
      paragraphs: [
        "Resize an image to suit its largest rendered size and expected display density, then compare JPG and WebP output. Use PNG where lossless edges or compatibility matter. A smaller encoded file reduces transfer bytes, but it does not by itself prove a faster page or passing Core Web Vitals.",
        "A 600 CSS-pixel slot may benefit from a 1200-pixel source on a 2× display. That is a layout decision, not a universal size recommendation. Avoid serving a huge camera original to every screen.",
      ],
    },
    {
      heading: "Optimize and measure the real page",
      paragraphs: [
        "The examples below compare our actual browser encodings. These are local fixture results, not network-speed measurements or forecasts for your site.",
        "Declare image width and height in your page to reserve space. Use responsive image sizes for different layouts. Do not lazy-load the main above-the-fold image simply to reduce initial requests.",
      ],
      steps: [
        "Resize a copy to the display dimensions you need.",
        "Convert to WebP or JPG and inspect the result; keep transparency if required.",
        "Compare output bytes and visual quality, not the quality number alone.",
        "Install the image, then measure the page on a mobile connection and review field performance when available.",
      ],
    },
  ],
  "image-upload-errors": [
    {
      heading: "Check bytes, dimensions and real format",
      paragraphs: [
        "A file can satisfy a size limit and still fail a dimension or format rule. Read the destination’s requirements and check all three before retrying. Changing .png to .jpg does not convert the image.",
        "Image Reshaper accepts JPG, PNG and WebP in the standard tools, up to 20 MB per file, 8192 pixels per side and 25 million pixels. HEIC has its own converter. SVG, GIF, PDF and arbitrary renamed files are not accepted by the standard uploader.",
      ],
    },
    {
      heading: "Match the fix to the error",
      paragraphs: [
        "Our automated fixture check renames plain text to .jpg and sets its MIME type to image/jpeg. It is rejected because the bytes do not identify a JPG. A 21 MiB input is also rejected before decoding. These are validation examples, not a claim that every malicious file can be detected.",
        "If a valid image cannot be decoded, export a new copy from a trusted image editor. If your browser cannot encode WebP, choose JPG or PNG. For a portal-specific error after download, check its own format and minimum-dimension rules.",
      ],
      steps: [
        "For too many bytes, use target-size compression and inspect its result.",
        "For incorrect width or height, use Image Resizer with the required fit or crop mode.",
        "For the wrong format, use Image Converter and download the new file.",
        "For an unreadable file, try a fresh export rather than repeatedly renaming it.",
      ],
    },
  ],
  "when-resizing-beats-lowering-quality": [
    {
      heading: "Two levers for shrinking an image file",
      paragraphs: [
        "When an image exceeds an upload cap or slows down a page, you have two main levers: lowering encoder quality (compression) or reducing pixel width and height (resizing). Lowering quality forces the encoder to discard fine detail and edges across every block of pixels, while keeping all the original pixels in the file.",
        "Reducing pixel dimensions cuts the total number of pixels the encoder has to store. Halving width and height (from 1200 × 800 to 600 × 400) reduces pixel count by 75%, which often brings a large file well below 100 KB without resorting to heavy compression artifacts.",
      ],
    },
    {
      heading: "What our Chromium quality vs. resize experiment showed",
      paragraphs: [
        "We ran our 733,759-byte 1200 × 800 synthetic texture JPG through both paths in Chromium. Dropping JPG quality at full 1200 × 800 dimensions reduced the file to 595,989 bytes at Q90, 422,693 bytes at Q75, 300,430 bytes at Q50, and 172,279 bytes at Q25. Reaching under 100,000 bytes at full resolution required Q15 (99,526 bytes), leaving noticeable softness.",
        "Resizing the same image to 600 × 400 first and encoding at a high 80% quality produced an 85,761-byte file—an 88.3% reduction that beat the Q15 full-resolution file on byte size while avoiding severe block artifacts.",
      ],
      bullets: [
        "Resize first when: your image is larger than the display slot (for example, a 4000 px phone photo uploaded for an 800 px blog or profile slot).",
        "Compress without resizing when: the portal enforces exact or minimum pixel dimensions (such as 1200 × 1200) and only bytes are too high.",
        "Combine both carefully when: you need a tiny file (under 100 KB) from a multi-megabyte camera original.",
      ],
    },
    {
      heading: "Practical workflow",
      paragraphs: [
        "Check the destination’s minimum width and height first. If no minimum prevents it, resize down to the largest size that still looks sharp in place, then run target compression if you still exceed the byte cap.",
      ],
      steps: [
        "Open Image Resizer and check your starting dimensions.",
        "Scale down with Lock ratio enabled to a sensible target edge (such as 800–1600 px for web or email).",
        "If the result is still above your byte limit, pass it to Image Compressor or Compress to 100 KB.",
        "Inspect the final image at 100% zoom before submitting.",
      ],
    },
  ],
  "why-converting-png-to-jpg-changes-transparency": [
    {
      heading: "Why transparent pixels disappear in JPG",
      paragraphs: [
        "PNG and WebP support an alpha channel—an extra value per pixel that stores how opaque or transparent each point is (from 0% invisible to 100% solid). That is why logos, stickers, and UI cutouts saved as PNG blend smoothly over any webpage background.",
        "The JPEG (JPG) standard has no alpha channel. Every pixel in a JPG must store full opaque color values. When a converter draws a transparent PNG onto a canvas and exports JPG, every transparent or semi-transparent pixel has to be blended onto a solid background color.",
      ],
    },
    {
      heading: "Choosing the fill color instead of getting surprised",
      paragraphs: [
        "Many converters silently flatten transparent PNGs onto pure black or pure white. Black halos or solid white boxes around dark logos usually happen because the user did not control that background fill.",
        "In Image Reshaper’s converter (including PNG to JPG), you can select the exact hex background color when JPG output is chosen (white by default). Match the color of the slide, email, or form where the JPG will sit—for example, our transparent 1200 × 800 fixture exported with #0000ff blue in the measured run below.",
      ],
    },
    {
      heading: "When WebP or PNG is the better option",
      paragraphs: [
        "If you want a smaller file than PNG without losing transparency, convert PNG to WebP instead. In our Chromium fixture comparison on the 38,158-byte transparent graphic, 80% WebP shrank the file to 8,554 bytes (77.6% smaller) while keeping transparency intact, whereas 80% JPG was 22,310 bytes and flattened the background.",
      ],
      steps: [
        "Ask whether the destination truly requires JPG.",
        "If modern websites or apps accept WebP, use PNG to WebP to keep alpha transparency and save bytes.",
        "If a portal strictly requires JPG, use PNG to JPG and pick a background color that matches where the image will appear.",
      ],
    },
  ],
  "how-to-verify-image-metadata-is-removed": [
    {
      heading: "Why checking after stripping matters",
      paragraphs: [
        "Cameras and smartphones embed EXIF, XMP, and IPTC metadata blocks inside image files—including device model, timestamps, software tags, and GPS coordinates. Re-encoding an image through a browser Canvas creates a fresh pixel stream without copying those metadata segments, which is how Remove Image Metadata cleans a file locally.",
        "Before sharing sensitive photos—such as home marketplace listings, field site photos, or document scans—it is worth verifying on your own device that the downloaded copy actually has no remaining camera or location fields.",
      ],
    },
    {
      heading: "What our automated fixture verified",
      paragraphs: [
        "In our Chromium verification suite, we took a 1200 × 800 JPG (733,795 bytes with an injected EXIF orientation tag = 6), processed it through renderImage at quality 92, and checked two things: first, that the browser rotated the pixels into upright 800 × 1200 orientation so the picture does not turn sideways; second, that the output bytes (631,169 bytes) contained no Exif header segment.",
        "Note that Image Reshaper’s Target Compressor returns files unchanged if they are already under the byte limit in the chosen format, which preserves original metadata. Use Remove Image Metadata explicitly whenever stripping EXIF is your goal.",
      ],
    },
    {
      heading: "How to inspect the downloaded file on your device",
      paragraphs: [
        "After downloading the cleaned copy, inspect it using your operating system’s built-in file properties before uploading or emailing it.",
      ],
      steps: [
        "Windows: right-click the downloaded image, choose Properties, open the Details tab, and confirm Camera, Date taken, and GPS latitude/longitude fields are blank.",
        "macOS: open the downloaded file in Preview, press Command + I (or Tools → Show Inspector), and verify there is no Exif or GPS tab showing location coordinates.",
        "iPhone / iPad: save the file to Photos or Files, open Info (i), and check that no location map or camera lens details appear.",
        "Android: open the image details in Files or Google Photos and verify location and camera model are absent.",
      ],
    },
  ],
  "browser-image-compression-benchmark": [
    {
      heading: "Research question & reproducible test setup",
      paragraphs: [
        "Can browser-based image processing reliably satisfy exact file-size ceilings (20 KB, 50 KB, 100 KB, and 200 KB) and fixed pixel dimensions consistently across browser engines? On 16 December 2026 we ran Image Reshaper’s actual production encoders (renderImage, renderDecodedImage, and compressToMaxBytes) in headless Google Chrome 159.0.8154.107 (Blink/Skia) and WebKit 27.2 (Apple CoreGraphics) across six deterministic Canvas fixtures exported identically as lossless PNG inputs.",
        "Fixtures covered a 1200 × 800 smooth gradient with soft grain (photo_like), 1200 × 800 uncorrelated noise (high_entropy), 1200 × 800 flat UI graphic, 1200 × 800 transparent graphic, 600 × 800 synthetic portrait frame, and 600 × 200 synthetic scanned signature. No camera photographs or fabricated estimates were used, and different content or Firefox/mobile hardware can still produce different exact byte counts.",
      ],
    },
    {
      heading: "Chrome vs. WebKit JPEG size divergence at identical quality",
      paragraphs: [
        "Passing the exact same canvas.toBlob('image/jpeg', quality) parameter yields substantially larger files on WebKit 27.2 than on Chrome 159 across every photographic and portrait fixture—from 55.5% larger on 600 × 800 portrait Q90 to 186.4% larger on 1200 × 800 smooth gradient Q50.",
      ],
      table: {
        caption: "Identical lossless source fixtures encoded at matched Canvas quality sliders",
        columns: ["Fixture & Quality", "Chrome 159 JPG", "WebKit 27.2 JPG", "WebKit vs Chrome", "Chrome 159 WebP"],
        rows: [
          ["photo_like (1200×800, Q90)", "183,568 B (14.8 ms)", "342,597 B (21.0 ms)", "+86.6%", "181,680 B (64.2 ms)"],
          ["photo_like (1200×800, Q50)", "27,040 B (11.9 ms)", "77,444 B (13.0 ms)", "+186.4%", "11,800 B (37.5 ms)"],
          ["photo_like (1200×800, Q10)", "7,592 B (13.1 ms)", "19,152 B (13.0 ms)", "+152.3%", "6,148 B (34.3 ms)"],
          ["portrait_sim (600×800, Q90)", "13,903 B (2.9 ms)", "21,621 B (4.0 ms)", "+55.5%", "6,692 B (12.6 ms)"],
          ["signature_sim (600×200, Q50)", "3,956 B (1.1 ms)", "5,839 B (1.0 ms)", "+47.6%", "2,456 B (3.6 ms)"],
        ],
      },
    },
    {
      heading: "When fixed dimensions conflict with strict byte caps",
      paragraphs: [
        "When an application form locks width and height (so adaptive tools cannot downscale), encoder minimums create browser-dependent size floors. In our tests, 32-bit RGBA Canvas PNG ignores the quality parameter and stays 1,685,599–1,907,403 B on photo_like 1200 × 800—exceeding every 20–200 KB limit in that encoder. For JPEG on flat_graphic 1200 × 800 aiming for 20,000 B, Chrome 159 fits at full 1200 × 800, whereas WebKit 27.2 hits a Q10 floor at 23,393 B and would have to downscale to 984 × 656 to pass. On high_entropy 1200 × 800 aiming for 100 KB, Chrome 159 stays 1200 × 800 while WebKit 27.2 hits a 171,176 B floor and downscales to 984 × 656.",
        "WebP adds two further constraints: WebKit 27.2 returns a PNG fallback on canvas.toBlob('image/webp'), which Image Reshaper rejects cleanly rather than saving mislabeled bytes; and in Chrome 159, WebP encoding runs 4×–12× slower per pass than JPEG and hits a 218 KB floor on uncorrelated 1200 × 800 pixel noise (requiring downscaling to 365 × 244 over 43 passes / 1,025 ms to meet 20 KB).",
      ],
    },
    {
      heading: "Practical takeaways & downloadable benchmark data",
      paragraphs: [
        "These measured differences reflect Chrome 159 and Playwright WebKit 27.2 on macOS ARM64 across six synthetic Canvas fixtures; real photographs and other Safari or browser versions can behave differently.",
      ],
      bullets: [
        "Never expect arbitrary images at locked high pixel counts to meet tiny byte caps (such as 20 KB) across every browser encoder—especially under tested WebKit 27.2 JPEG floors.",
        "Choose JPG rather than PNG for strict 10–200 KB form uploads unless transparency or lossless line art is explicitly required.",
        "Transparency stays [0,0,0,0] in PNG and Chrome WebP (8,554 B), whereas JPG flattens transparent pixels to solid fill.",
        "Download the raw measured Chrome 159 vs WebKit 27.2 benchmark files from /examples/cross-browser-benchmark-2026.json and /examples/cross-browser-benchmark-2026.csv (methodology and complete analysis in ORIGINAL_BENCHMARK_REPORT.md).",
      ],
    },
  ],
};
