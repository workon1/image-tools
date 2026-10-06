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
};
