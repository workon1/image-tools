import { practicalGuides } from "@/content/practicalGuides";
import type { ContentSection, GuideMeta } from "@/content/types";

import { guides } from "@/content/guideManifest";
export { guides } from "@/content/guideManifest";

export const guideContent: Record<string, ContentSection[]> = {
  "convert-jpg-to-png": [
    {
      heading: "What the conversion actually does",
      paragraphs: [
        "Converting JPG to PNG changes the container and the compression method, not the content. The decoder reads your JPG, reconstructs the pixel grid as accurately as the format allows, and the encoder writes those exact pixels into a PNG. From that point forward the image is lossless: you can open and re-save it as many times as you like without further degradation.",
        "What conversion cannot do is undo the compression that was already applied. JPEG permanently discards detail when the file is first created. If your source has visible blocking around edges, colour smearing in fine textures, or a soft, mushy quality, PNG will faithfully preserve every one of those flaws at a larger file size. This surprises people who expect a lossless format to mean a better picture.",
      ],
    },
    {
      heading: "Legitimate reasons to convert",
      paragraphs: [
        "Despite that caveat, the conversion is genuinely useful in several situations, all of which share a common theme: you are about to do something to the image that would suffer from further lossy compression.",
      ],
      bullets: [
        "You are starting an editing session and will save intermediate versions. Working in PNG avoids stacking new JPEG artefacts on top of old ones with each save.",
        "A design tool, printer, or piece of enterprise software refuses JPG or handles it poorly.",
        "You plan to cut out the subject and add a transparent background. The JPG itself has no transparency, but PNG is the format that can hold the result.",
        "You are archiving a specific frame and want to guarantee it will never degrade further.",
        "You need to overlay the image on varied backgrounds and want crisp edges without recompression halos.",
      ],
    },
    {
      heading: "The transparency misunderstanding",
      paragraphs: [
        "This is the single most common confusion around JPG to PNG. PNG supports an alpha channel, which stores per-pixel transparency. JPG does not. Because of that, people often assume that converting a JPG to PNG will make its background transparent.",
        "It will not. A JPG is always a fully opaque rectangle of pixels. Converting it produces a PNG that is also a fully opaque rectangle; the file simply now has the capability to store transparency that it is not using. Making the background actually transparent requires a separate editing step where you select and delete the background, which is image editing rather than format conversion.",
      ],
    },
    {
      heading: "Expect a much larger file",
      paragraphs: [
        "A photograph converted from JPG to PNG commonly grows by a factor of five or more. A 1.2 MB JPG can easily become an 8 MB PNG. This is not a bug or a bad setting; it is the arithmetic of lossless compression applied to photographic content where almost no pixel repeats its neighbour.",
        "If your reason for converting was to get a smaller or better file for the web, PNG is the wrong direction entirely. Compress the JPG further, or convert it to WebP, which will usually beat the original JPG on size while keeping comparable quality.",
      ],
    },
    {
      heading: "A workflow that avoids the trap",
      paragraphs: [
        "The reliable pattern is to convert at the start of an editing process and never in the middle of a publishing one.",
      ],
      steps: [
        "Keep the camera original or highest-quality source you have, and do not overwrite it.",
        "Convert a copy to PNG when you need a lossless working file for editing.",
        "Do all your cropping, retouching, and compositing on that PNG.",
        "Export a final JPG or WebP once, at the end, sized for wherever it is going.",
        "Publish the exported file, and keep the PNG only if you expect to revise the work later.",
      ],
    },
    {
      heading: "Converting privately",
      paragraphs: [
        "The JPG to PNG tool on this site decodes and re-encodes entirely in your browser using the Canvas API, so the image is never sent to a server to be converted. One side effect worth knowing is that re-encoding through a canvas does not carry across the original EXIF metadata, so camera model, timestamps, and any GPS coordinates are dropped from the PNG. If stripping metadata is your actual goal rather than a side effect, the dedicated Remove Image Metadata tool is the clearer choice.",
      ],
    },
  ],

  "resize-images-for-social-media": [
    {
      heading: "Aspect ratio matters more than pixel count",
      paragraphs: [
        "The most common social media image mistake is worrying about resolution while ignoring shape. Every platform crops uploads to fit fixed slots. If you hand Instagram a wide landscape photo for a square post, it will crop the sides off, and it will make that decision without consulting you. The subject you carefully framed can end up half out of shot.",
        "Decide the aspect ratio first, crop deliberately to that shape so you control what survives, and only then worry about pixel dimensions. Getting this order right eliminates most bad social crops before they happen.",
      ],
    },
    {
      heading: "Dimensions by platform",
      paragraphs: [
        "These are the sizes that currently work well across the major networks. Platforms adjust their layouts periodically, so treat these as reliable defaults rather than permanent law, and check the official help pages if something looks wrong after upload.",
      ],
      table: {
        caption: "Common social image dimensions and ratios",
        columns: ["Platform and placement", "Ratio", "Pixels"],
        rows: [
          ["Instagram square post", "1:1", "1080 × 1080"],
          ["Instagram portrait post", "4:5", "1080 × 1350"],
          ["Instagram story or reel", "9:16", "1080 × 1920"],
          ["Facebook feed image", "1.91:1", "1200 × 630"],
          ["Facebook cover photo", "≈2.7:1", "820 × 312"],
          ["X (Twitter) in-stream image", "16:9", "1600 × 900"],
          ["LinkedIn shared post image", "1.91:1", "1200 × 627"],
          ["YouTube thumbnail", "16:9", "1280 × 720"],
          ["TikTok video cover", "9:16", "1080 × 1920"],
          ["Pinterest standard pin", "2:3", "1000 × 1500"],
          ["Profile photo (most platforms)", "1:1", "400 × 400 or larger"],
        ],
      },
    },
    {
      heading: "Crop first, then resize",
      paragraphs: [
        "Cropping and resizing are different operations and people frequently conflate them. Cropping discards pixels outside a rectangle you choose, changing composition and shape. Resizing scales the entire image up or down, changing pixel dimensions while keeping everything in frame.",
        "If a platform wants a square and your photo is 4000×3000, resizing alone to 1080×1080 will squash everyone in the picture horizontally. You need to crop to a square first, deciding what to lose, and then resize the square result down to 1080. The Image Cropper includes presets for the common ratios, and the Image Resizer handles the final scaling with aspect ratio locked.",
      ],
      steps: [
        "Pick the placement you are posting to and note its ratio from the table above.",
        "Open the Image Cropper, choose the matching ratio preset, and position the box so the subject sits where you want it.",
        "Check the edges. Faces near a border often get clipped by profile-photo circles, so leave margin.",
        "Resize the cropped result to the recommended pixel dimensions with aspect ratio locked.",
        "If the platform rejects the upload for size, compress the result rather than shrinking dimensions further.",
      ],
    },
    {
      heading: "Do not upload more pixels than needed",
      paragraphs: [
        "Uploading a 6000-pixel camera original does not produce a sharper post. Every platform re-encodes and downscales what you send, using its own compression settings that you have no control over. Handing it an enormous file simply means the platform's compressor makes more aggressive decisions, and the result is often worse than if you had exported a correctly sized image yourself.",
        "Resizing to roughly the recommended dimensions before upload gives you control over the downscale, which is the step that most affects perceived sharpness. It also uploads faster on mobile data.",
      ],
    },
    {
      heading: "File size and format for social",
      paragraphs: [
        "Use JPG for photographs, which is what every platform expects and optimises for. Use PNG when the image contains text overlays, a logo, or flat graphics, because lossy compression smears small lettering. WebP is increasingly accepted but support varies by platform and by upload path, so JPG remains the safer default for photos.",
        "If an upload is rejected for being too large, run it through the Image Compressor rather than reducing dimensions below the recommended size. Dropping from 1080 to 600 pixels to save bytes will look noticeably soft on a modern phone screen, whereas moderate compression at full size usually will not.",
      ],
    },
  ],

  "reduce-photo-size-for-email": [
    {
      heading: "Why email rejects your photos",
      paragraphs: [
        "Most mail providers cap attachments at around 25 MB, and many corporate mail servers are configured far lower, sometimes at 10 MB or even 5 MB. The limit applies to the encoded message, not the raw files, and email encoding inflates attachments by roughly a third. A batch of files that looks like 20 MB on disk can exceed a 25 MB limit once it is packaged for sending.",
        "The problem compounds quickly with phone photos. A single modern smartphone image is often three to eight megabytes, so five holiday pictures can breach a corporate limit on their own. The bounce message you receive is usually cryptic, and it often arrives hours later, which is why it is worth sizing images correctly before you hit send.",
      ],
    },
    {
      heading: "What size to aim for",
      paragraphs: [
        "There is no single correct answer, but these targets work well in practice and keep photos looking good on the screens people actually read email on.",
      ],
      table: {
        caption: "Practical targets for emailed images",
        columns: ["Purpose", "Long edge", "File size"],
        rows: [
          ["Quick reference photo or screenshot", "1200 px", "100–200 KB"],
          ["Photo the recipient will actually look at", "1600 px", "200–500 KB"],
          ["Photo the recipient may print at A4", "2400 px", "1–2 MB"],
          ["Document scan with text", "2000 px", "200–400 KB, grayscale if possible"],
          ["Several photos in one message", "1600 px each", "under 300 KB each"],
        ],
      },
    },
    {
      heading: "The two-step shrink",
      paragraphs: [
        "Resizing and compressing do different jobs and work best together. Resizing reduces the number of pixels, which is the dominant factor in file size. Compression then reduces how many bytes each remaining pixel costs. Doing only the second on a huge image forces harsh quality settings; doing both lets each work gently.",
      ],
      steps: [
        "Resize the long edge to around 1600 pixels using the Image Resizer, with aspect ratio locked.",
        "Compress the result to roughly half its size with the Image Compressor, or to a fixed cap with the 200 KB tool.",
        "Check the downloaded file size, then attach it.",
        "For several photos, repeat per image rather than sending one giant message, or use your mail provider's cloud link option for anything over the limit.",
      ],
    },
    {
      heading: "When to send a link instead",
      paragraphs: [
        "Compression has limits, and there are cases where shrinking is the wrong answer. If the recipient needs full-resolution originals for printing, editing, or archival, do not degrade them to fit an attachment. Use a shared link from your cloud storage, which most mail clients now offer directly in the compose window when they detect a large attachment.",
        "The rule of thumb: compress when the recipient will look at the photo, and link when the recipient will work with it. Sending a heavily compressed image to a printer or designer wastes everyone's time, because they will simply ask for the original.",
      ],
    },
    {
      heading: "Strip metadata before you send",
      paragraphs: [
        "Photos carry more than pixels. Camera originals typically embed the device model, the exact timestamp, and often GPS coordinates showing precisely where the picture was taken. Emailing a holiday photo to a colleague can inadvertently share your home address if the picture was taken in your garden.",
        "Running the file through the Remove Image Metadata tool before attaching removes those fields. Compression through this site's tools also re-encodes the image, which drops most metadata as a side effect, but the dedicated tool is the explicit way to do it when privacy is the actual goal rather than a bonus.",
      ],
    },
  ],

  "remove-exif-gps-from-photos": [
    {
      heading: "What your camera writes into every photo",
      paragraphs: [
        "Every time a camera or phone saves a picture, it embeds a block of structured data alongside the pixels. The standard is called EXIF, short for Exchangeable Image File Format, and it was designed to help photographers understand how a shot was taken. It records the camera make and model, the lens, aperture, shutter speed, ISO, focal length, and the exact date and time down to the second.",
        "On a phone, it usually records considerably more. If location services were enabled for the camera, the file contains GPS coordinates accurate to within a few metres, along with altitude and sometimes compass direction. Some devices add the phone's unique identifiers, the software version, and in certain cases an owner name configured during setup.",
      ],
    },
    {
      heading: "When this becomes a real problem",
      paragraphs: [
        "For a photographer reviewing their own archive, EXIF is genuinely useful. The risk appears when files leave your control, because most people have no idea the data is travelling with the image.",
        "The scenarios below are not hypothetical; they are the common ways location data leaks in practice.",
      ],
      bullets: [
        "Selling an item online with photos taken at home, where the coordinates point to your front door.",
        "Posting pictures of children and revealing the location of a school or playground on a regular schedule.",
        "Sharing holiday photos while away, which simultaneously confirms your home is empty.",
        "Sending a document scan or ID photo where the timestamp contradicts what you told the recipient.",
        "Publishing images from a confidential site, office, or unreleased product location.",
        "Journalists or activists sharing material that could identify a source's whereabouts.",
      ],
    },
    {
      heading: "Social networks are not a reliable safeguard",
      paragraphs: [
        "It is often said that social platforms strip EXIF automatically. Several major ones do remove most metadata from images displayed publicly, but this should not be treated as protection. Behaviour varies between platforms, between upload paths such as app versus web, and over time as products change. Direct messages, cloud storage links, and email attachments typically preserve metadata entirely.",
        "More importantly, the platform stripping data for public display does not mean the platform did not receive and retain it. If your concern is what a company holds rather than what strangers can download, removing the data before upload is the only approach that actually works.",
      ],
    },
    {
      heading: "How to check what a photo contains",
      paragraphs: [
        "Before stripping anything, it is worth seeing what is actually there, because the result is often surprising.",
      ],
      steps: [
        "On Windows, right-click the file, choose Properties, and open the Details tab.",
        "On macOS, open the image in Preview, then choose Tools followed by Show Inspector and select the GPS tab if present.",
        "On iPhone, open the photo, swipe up or tap the information button, and look for a map beneath the image.",
        "On Android, open the photo in Google Photos and tap the information icon to see location and camera details.",
      ],
    },
    {
      heading: "Removing it",
      paragraphs: [
        "The Remove Image Metadata tool on this site re-encodes the image through a canvas, which produces a new file containing the pixels and nothing else. Camera fields, timestamps, and GPS coordinates are not carried across. Because the work happens in your browser, the photo containing the location you are trying to protect is never uploaded to a server in order to have that location removed, which would rather defeat the purpose.",
        "Two things worth knowing. First, this is not the same as blurring faces or removing identifying detail from the visible image; if a street sign or house number is in frame, you still need to crop or edit it out. Second, stripping metadata is irreversible in the exported copy, so keep your original if the camera settings matter to you.",
      ],
    },
    {
      heading: "Preventing it at the source",
      paragraphs: [
        "If you routinely share photos, turning off location tagging in the camera app is more reliable than remembering to strip files afterwards. On iPhone this lives under Settings, Privacy and Security, Location Services, then Camera, where you can set access to Never. On most Android devices it is a location toggle inside the camera app's own settings.",
        "You lose the convenience of a map view in your photo library, which some people value highly. A reasonable middle ground is to leave tagging on for personal archiving and strip metadata deliberately whenever a photo is about to be shared publicly.",
      ],
    },
  ],

  "browser-image-privacy": [
    {
      heading: "What happens with a traditional online converter",
      paragraphs: [
        "The familiar model works like this. You choose a file, your browser uploads the bytes to the operator's server, a process there converts it, the result is stored, and you are given a link to download it. The interaction feels instant, which disguises how much has happened out of sight.",
        "Even with an entirely honest operator, your image now exists somewhere you cannot inspect. It may sit in a processing queue, be written to temporary disk, appear in server logs or error traces, be replicated into backups, or be cached at a content delivery network edge close to whoever downloads it. Deletion policies are usually stated in hours, but you have no way to verify them, and they only cover the copies the operator knows about.",
      ],
    },
    {
      heading: "Why this matters for specific files",
      paragraphs: [
        "For a stock photograph destined for a public blog post, none of this is worth worrying about. The calculation changes entirely for other categories of file, and these are exactly the ones people most often need to convert or compress in a hurry.",
      ],
      bullets: [
        "Identity documents, passports, and visa photographs being prepared for a portal.",
        "Medical images, prescriptions, or insurance paperwork.",
        "Bank statements and signed contracts scanned for submission.",
        "Screenshots of internal dashboards, customer data, or unreleased product work.",
        "Personal photographs of family members, particularly children.",
        "Anything covered by a confidentiality agreement or professional duty.",
      ],
    },
    {
      heading: "What in-browser processing actually means",
      paragraphs: [
        "Modern browsers can decode, manipulate, and re-encode images without any server involvement. When you select a file here, JavaScript running in your own tab reads it, draws it onto an HTML canvas, applies the transformation, and asks the browser to produce a new encoded file. That result is handed to you as a blob URL, which is a reference to data held in your device's memory.",
        "The practical consequence is that the conversion does not require us to receive your image. There is no upload step for the file itself, no server-side copy, and no retention policy to trust, because there is nothing on our side to retain. Closing the tab discards the working data.",
      ],
    },
    {
      heading: "Being precise about what does leave your device",
      paragraphs: [
        "Honesty matters more than marketing here, so it is worth being specific rather than claiming that nothing at all is transmitted.",
        "Loading the page itself involves normal web requests: your browser fetches HTML, JavaScript, stylesheets, and fonts, and our host records standard server log information such as your IP address and user agent, as any web server does. If analytics is active and your consent choices permit it, we record events describing which tool was opened and whether a conversion succeeded. Those events are built to exclude filenames, image data, and metadata. What never travels is the image content itself.",
      ],
    },
    {
      heading: "The limits of local processing",
      paragraphs: [
        "In-browser tools are not magic and they come with genuine trade-offs. Your device does the work, so a very large file can be slow on an older phone, and browsers cap how much memory a tab may use. That is why this site enforces limits of 20 MB per file, ten files at a time, 8192 pixels on a side, and 25 megapixels; those numbers exist to avoid crashing the tab rather than to upsell anything.",
        "Some formats are also awkward locally because browsers do not include a decoder for them. Where support is missing, the honest response is an error message rather than a silent fallback that quietly uploads your file somewhere. A tool that claims to handle everything locally with no limits is worth a second look.",
      ],
    },
    {
      heading: "Sensible habits regardless of tool",
      paragraphs: [
        "Prefer local processing for anything you would not be comfortable posting publicly. Crop sensitive detail out of screenshots before sharing rather than relying on the recipient not to look closely. Strip metadata on photographs that reveal a location. Open and check the exported file before you attach or upload it, because a mistake caught locally is free and one caught after sending is not.",
        "When a cloud service genuinely is the only option for a particular format, send a redacted or lower-value copy rather than the only original you have, and read what the operator says about retention before you upload.",
      ],
    },
  ],

  "passport-photo-size-requirements": [
    {
      heading: "Why identity photos get rejected — and when not to crop",
      paragraphs: [
        "Identity and visa photo rejections rarely come down to file size alone. Official portals validate multiple properties at once—pixel dimensions, aspect ratio, KB bounds, JPEG color space, head proportion, background lighting, and signs of software editing—and often stop on the first mismatch.",
        "Before cropping or resizing anything, confirm whether your portal wants you to submit a pre-cropped file or let the portal crop it automatically. For example, UK HM Passport Office online guidance explicitly tells phone applicants to include head, shoulders, and upper body and NOT crop the photo themselves (minimum 600 × 750 px, 50 KB to 10 MB), whereas US DS-160 visa digital uploads require an exact 1:1 square between 600 × 600 and 1200 × 1200 px at 240 KB or less.",
      ],
    },
    {
      heading: "Physical print sizes vs. digital pixel dimensions",
      paragraphs: [
        "Digital cameras and browsers measure width and height in pixels, not millimeters or inches. Converting a physical passport rule to pixels requires a target print density, conventionally 300 pixels per inch (DPI/PPI): pixels = inches × 300, or (millimeters ÷ 25.4) × 300.",
        "A 2 × 2 inch US print photo equals 600 × 600 px at 300 DPI. A 35 × 45 mm ICAO print size converts mathematically to 413 × 531 px at 300 DPI, yet digital portals frequently set higher pixel minimums—for example 600 × 750 px in the UK, 630 × 810 px for India ICAO digital uploads, or 1200 × 1800 px minimum for Canadian online passport renewals. Always follow the authority's published pixel floor when submitting online instead of computing pixels strictly from print millimeters.",
      ],
    },
    {
      heading: "Verified official requirements (source review 17 December 2026)",
      paragraphs: [
        "The summary below reflects official UK, India CGI, and Canada source pages re-checked directly on 2026-12-17 (pending owner review prior to production merge; note that travel.state.gov returned an automated Cloudflare challenge during server verification and requires owner browser spot-check). Always verify your current form instructions directly with the issuing authority; Image Reshaper is unaffiliated with any government agency and cannot guarantee portal acceptance.",
      ],
      table: {
        caption: "Official passport and visa photo specifications reviewed 2026-12-16 / 2026-12-17",
        columns: ["Authority / Document", "Physical / Pixel Spec", "File Size & Format", "Key Portal Rules & Limitations"],
        rows: [
          [
            "US Dept. of State — Paper / Visa (DS-160) (checked 2026-12-16; manual check pending)",
            "2 × 2 in (51 × 51 mm); Digital 600 × 600 to 1200 × 1200 px (1:1)",
            "JPEG (sRGB), <= 240 KB (Online Passport Renewal allows 54 KB–10 MB)",
            "Head 50%–69% of height; plain white/off-white background; zero digital enhancements, filters, or retouching (travel.state.gov).",
          ],
          [
            "UK HM Passport Office — Digital Apply (re-verified 2026-12-17)",
            "Printed equivalent 35 × 45 mm; Digital min 600 × 750 px",
            "JPG / JPEG, 50 KB to 10 MB",
            "Unaltered by computer software; plain light-grey or cream background; do NOT self-crop phone uploads (gov.uk/photos-for-passports).",
          ],
          [
            "India / ICAO Digital Passport (re-verified 2026-12-17)",
            "Digital ICAO 630 × 810 px (printed specs vary by visa/passport notice)",
            "Colour JPEG (check specific application KB cap)",
            "Face covers 80%–85% (head and top of shoulders); white background; unaltered by software (cgiauckland.gov.in).",
          ],
          [
            "Canada IRCC — Passport Renewal (re-verified 2026-12-17)",
            "Paper/Mail: 50 × 70 mm (face 31–36 mm); Online Renewal: 1200 × 1800 to 3000 × 4500 px (3:2 portrait)",
            "Online Renewal: JPG/JPEG, 200 KB–5 MB",
            "Online renewal digital photos must be taken in person by a commercial photographer (studio name, address, and date required; no home scans) (canada.ca).",
          ],
          [
            "Schengen / VFS Standard Print",
            "35 × 45 mm (~413 × 531 px at 300 DPI for digital scans)",
            "Usually paper prints or consulate-specific JPEG",
            "Head height 32–36 mm (70%–80% of frame); plain light-grey or off-white background without shadows.",
          ],
        ],
      },
    },
    {
      heading: "Prohibited alterations and real-world limitations",
      paragraphs: [
        "Most official passport rules explicitly prohibit altering appearance, smoothing skin, replacing backgrounds with AI, brightening eye whites, or editing out eyeglasses. Changing pixel values can trigger automated tamper detection even when a face looks cleaner to the naked eye.",
        "Limit browser edits strictly to lossless cropping (only where the portal expects pre-cropped input), exact dimension resizing, cautious JPEG compression inside the stated KB bracket, and EXIF metadata stripping. If a photo has uneven facial shadows, harsh glare, tilted shoulders, or busy background clutter, retake the original photograph in soft daylight instead of trying to repair it digitally.",
      ],
      bullets: [
        "US Dept. of State Passport & Digital Image Rules: https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html",
        "UK HM Passport Office Digital Photo Rules: https://www.gov.uk/photos-for-passports",
        "Consulate General of India ICAO Photo Spec: https://www.cgiauckland.gov.in/page/specifications-for-the-passport-photos/",
        "Government of Canada Passport Photos: https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html",
      ],
    },
    {
      heading: "Taking a clean home capture & preparing exact dimensions",
      paragraphs: [
        "Stand about half a metre in front of a matte white, light-grey, or cream wall (matching your destination authority) facing a bright window for even daylight. Have someone else hold the camera at eye level roughly 1.5–2 metres away—wide-angle arm's-length selfies distort facial proportions.",
        "If the official instructions require specific pixels and a byte range, crop gently if allowed (using Image Cropper), set exact target dimensions in Image Resizer or Application Photo Studio, verify the size in Compress to 100 KB or 200 KB, and use Remove Image Metadata so GPS coordinates and camera timestamps are not attached to your document.",
      ],
    },
  ],

  "how-to-make-a-favicon": [
    {
      heading: "What a favicon has to survive",
      paragraphs: [
        "A favicon is the small image that represents your site in a browser tab, a bookmark list, a history entry, and a phone home screen. The defining constraint is brutal: in a browser tab it is typically drawn at sixteen or thirty-two device pixels square. At that size you have room for a single strong shape and essentially nothing else.",
        "This is why favicons made by shrinking a full logo almost always fail. Wordmarks become illegible smudges, thin strokes vanish entirely, and detailed illustrations turn into noise. The favicon is not a miniature of your logo; it is a separate mark that shares the logo's identity.",
      ],
    },
    {
      heading: "Designing a mark that works small",
      paragraphs: [
        "Work out what the simplest recognisable element of your brand is. Usually that is a single letter, a monogram of two letters, or one distinctive shape from the full logo. Strip everything else away.",
      ],
      bullets: [
        "Use one or two colours with strong contrast between foreground and background.",
        "Avoid text longer than two characters; three or more will not be readable.",
        "Keep strokes thick, because hairlines disappear or alias badly at small sizes.",
        "Fill the square. A mark floating in generous padding looks tiny next to competitors' icons.",
        "Test against both light and dark browser themes, since a dark mark on transparency vanishes in dark mode.",
        "Check it at actual size on a real screen rather than judging a zoomed preview.",
      ],
    },
    {
      heading: "The sizes browsers and devices request",
      paragraphs: [
        "Different contexts ask for different files. You do not need every size ever specified, but covering this set handles the overwhelming majority of real requests.",
      ],
      table: {
        caption: "Icon sizes worth generating",
        columns: ["Size", "Used for"],
        rows: [
          ["16 × 16", "Browser tab and bookmark bar on standard-density screens"],
          ["32 × 32", "Browser tab on high-density screens, Windows taskbar"],
          ["48 × 48", "Windows site shortcuts and some bookmark views"],
          ["180 × 180", "Apple touch icon for iOS home screens"],
          ["192 × 192", "Android home screen and web app manifest"],
          ["512 × 512", "Progressive web app splash screens and app listings"],
          ["favicon.ico", "Legacy fallback requested from the site root"],
        ],
      },
    },
    {
      heading: "Generating and installing the files",
      paragraphs: [
        "The Favicon Generator on this site takes a square source image, crops from the centre, and exports 16, 32, 48 and 180 pixel PNG files along with a favicon.ico, all in your browser. Start from the largest, cleanest version of your mark you have, ideally at least 512 pixels square, because scaling down produces far better results than scaling up.",
        "Installation depends on your stack, but the general shape is the same. Place favicon.ico at the site root, since some browsers and crawlers request that exact path regardless of what your markup says, and reference the PNG sizes from your HTML head or your framework's metadata configuration.",
      ],
      steps: [
        "Prepare a square source image at 512 pixels or larger with your simplified mark filling the frame.",
        "Run it through the Favicon Generator and download the exported set.",
        "Put favicon.ico in your site root so requests to /favicon.ico succeed.",
        "Add link elements for the PNG sizes and the Apple touch icon in your document head.",
        "For a web app manifest, generate separate 192 and 512 pixel icons with Image Resizer; the favicon tool does not export those sizes.",
        "Load the site in a private window and check the tab, because browsers cache favicons aggressively and you may otherwise keep seeing the old one.",
      ],
    },
    {
      heading: "Common mistakes",
      paragraphs: [
        "The most frequent problem after installation is caching. Browsers hold onto favicons far longer than other assets, so a correct new icon can appear broken for days. Test in a fresh private window, and if you are changing an established icon consider a new filename to sidestep the cache entirely.",
        "The second most common issue is transparency in the wrong place. A transparent background looks clean against a light tab strip and disappears against a dark one. Unless you have specifically designed for both, a solid background colour in the icon itself is the safer choice.",
      ],
    },
  ],
  ...practicalGuides,
};

export function getGuide(slug: string): GuideMeta | undefined {
  return guides.find((guide) => guide.slug === slug);
}
