import type { GuideCategory, GuideMeta } from "@/content/types";

export const guideCategories: {
  id: GuideCategory;
  label: string;
  description: string;
}[] = [
  {
    id: "compression",
    label: "Compression",
    description: "Meet 100 KB / 200 KB upload limits and balance quality against dimensions.",
  },
  {
    id: "conversion",
    label: "Image conversion",
    description: "Choose between JPG, PNG, and WebP and understand transparency trade-offs.",
  },
  {
    id: "resizing",
    label: "Resizing and dimensions",
    description: "Set exact pixel sizes, crop for social platforms, and export favicons cleanly.",
  },
  {
    id: "privacy",
    label: "Privacy",
    description: "Strip EXIF/GPS camera data, verify metadata removal, and process locally.",
  },
  {
    id: "troubleshooting",
    label: "Practical troubleshooting",
    description: "Diagnose blurry exports, rejected uploads, and dimension or format mismatches.",
  },
];

export const guides: GuideMeta[] = [
  {
    slug: "compress-image-to-100kb",
    title: "How to Reduce an Image Below 100 KB or 200 KB",
    description:
      "Meet a byte limit with measured examples, quality and dimension trade-offs, and checks for forms that also require minimum dimensions.",
    updated: "2026-12-16",
    category: "compression",
  },
  {
    slug: "when-resizing-beats-lowering-quality",
    title: "When Resizing Is Better Than Lowering Image Quality",
    description:
      "Compare lowering JPG quality against reducing pixel dimensions using real measured browser outputs before deciding how to shrink a photo.",
    updated: "2026-12-16",
    category: "compression",
  },
  {
    slug: "jpg-vs-png-vs-webp",
    title: "JPG vs PNG vs WebP: Which Format Should You Use?",
    description:
      "A direct comparison of the three formats every website and upload form expects, with a decision table and the trade-offs that actually matter.",
    updated: "2026-10-06",
    category: "conversion",
  },
  {
    slug: "why-converting-png-to-jpg-changes-transparency",
    title: "Why Converting PNG to JPG Changes Transparency",
    description:
      "Why transparent backgrounds turn solid when exporting to JPG, how background color selection works, and when WebP is the better choice.",
    updated: "2026-12-16",
    category: "conversion",
  },
  {
    slug: "convert-jpg-to-png",
    title: "How to Convert JPG to PNG Without Losing More Quality",
    description:
      "What JPG to PNG conversion can and cannot fix, why the file gets bigger, and when the conversion is genuinely worth doing.",
    updated: "2026-09-15",
    category: "conversion",
  },
  {
    slug: "resize-images-for-social-media",
    title: "How to Resize Images for Social Media",
    description:
      "Aspect ratios and pixel dimensions for Instagram, Facebook, LinkedIn, X, YouTube, TikTok, and Pinterest, plus a workflow that avoids distorted faces.",
    updated: "2026-09-15",
    category: "resizing",
  },
  {
    slug: "reduce-photo-size-for-email",
    title: "How to Reduce Photo Size for Email Attachments",
    description:
      "Why mail servers reject large attachments, what size to aim for, and how to shrink a batch of photos without mailing a zip file.",
    updated: "2026-09-15",
    category: "compression",
  },
  {
    slug: "remove-exif-gps-from-photos",
    title: "How to Remove EXIF and GPS Data From Photos",
    description:
      "What metadata your camera embeds, when it becomes a privacy problem, and how to strip it before you post or send a picture.",
    updated: "2026-09-15",
    category: "privacy",
  },
  {
    slug: "how-to-verify-image-metadata-is-removed",
    title: "How to Verify That Image Metadata Has Been Removed",
    description:
      "Check Windows, macOS, iPhone, and Android file details to confirm EXIF camera tags and GPS coordinates are gone after re-encoding.",
    updated: "2026-12-16",
    category: "privacy",
  },
  {
    slug: "browser-image-privacy",
    title: "Why Browser-Side Image Tools Are More Private",
    description:
      "How local conversion differs from upload-based converters, what each model does with your file, and what still leaves your device.",
    updated: "2026-09-15",
    category: "privacy",
  },
  {
    slug: "image-size-for-website-speed",
    title: "How to Optimize Images for Website Speed",
    description:
      "Image weight is usually the largest part of a page. Here is how to size, format, and compress images so pages load fast on mobile networks.",
    updated: "2026-10-06",
    category: "compression",
  },
  {
    slug: "passport-photo-size-requirements",
    title: "Preparing Passport and ID Photos for Online Forms",
    description:
      "Official country rules, physical vs 300 DPI pixel sizes, no-alteration limits, and how to crop, resize, or compress without violating portal specs.",
    updated: "2026-12-16",
    category: "resizing",
  },
  {
    slug: "how-to-make-a-favicon",
    title: "How to Make a Favicon From an Image",
    description:
      "Which icon sizes browsers and phones actually request, how to design a mark that survives 16 pixels, and how to install the files.",
    updated: "2026-09-15",
    category: "resizing",
  },
  {
    slug: "resizing-vs-compression",
    title: "Resizing vs Compression: Pixels and File Size Explained",
    description:
      "Choose between changing pixel dimensions and reducing encoded file size, with a reproducible square-image example.",
    updated: "2026-12-16",
    category: "resizing",
  },
  {
    slug: "blurry-after-resizing",
    title: "Why Does My Image Look Blurry After Resizing?",
    description:
      "Diagnose upscaling, compression artifacts and display scaling, then choose dimensions that match where your image will appear.",
    updated: "2026-10-06",
    category: "troubleshooting",
  },
  {
    slug: "image-upload-errors",
    title: "Fix Image Upload Errors: File Size, Dimensions and Format",
    description:
      "Check byte limits, pixel dimensions and actual image format before retrying an upload. Includes invalid-file examples.",
    updated: "2026-10-06",
    category: "troubleshooting",
  },
  {
    slug: "browser-image-compression-benchmark",
    title: "Browser Image Compression Benchmark: Chrome vs WebKit at Exact KB Limits",
    description:
      "Measured Chrome 159 and WebKit 27.2 experiments across 20–200 KB caps, fixed dimensions, transparency, WebP support, and impossible targets.",
    updated: "2026-12-16",
    category: "compression",
  },
];
