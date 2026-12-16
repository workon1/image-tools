import Link from "next/link";
import { env } from "@/config/env";
import { routes, siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "About Image Reshaper",
  description:
    "Image Reshaper is a free, browser-side image utility that converts, compresses, resizes, and crops JPG, PNG and WebP, with a separate HEIC converter.",
  path: "/about",
});

export default function AboutPage() {
  const email = env.contactEmail;

  return (
    <main id="main" className="prose-page mx-auto w-full flex-1 px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-4xl font-semibold tracking-tight text-ink">About Image Reshaper</h1>
      <p className="mt-4 text-base leading-7 text-muted">
        {siteConfig.name} is an independent, free set of browser-based image utilities at{" "}
        {env.siteUrl} for converting, compressing, resizing, cropping, rotating, and exporting JPG,
        PNG, and WebP, plus a dedicated HEIC converter. The project exists so visitors can finish an
        everyday image task from search without creating an account or uploading private files to a
        remote server.
      </p>

      <h2>Why we built it</h2>
      <p>
        People constantly hit the same friction: a portal that caps uploads at 100 KB, a form that
        rejects WebP or iPhone HEIC photos, a PNG screenshot that is too large for email, or a
        social profile slot that crops a photo awkwardly. Cloud converters solve the format mismatch
        but introduce a second problem—your image leaves your device. We built Image Reshaper to be
        transparent about format trade-offs, strict about file limits, and clear that image bytes
        stay in your browser while you work.
      </p>
      <p>
        The toolset is intentionally focused. JPG, PNG, and WebP are supported across convert,
        compress, resize, crop, rotate, metadata removal, Base64, and favicon export. iPhone HEIC
        and HEIF photos use a dedicated client-side decoder on{" "}
        <Link href="/heic-to-jpg">/heic-to-jpg</Link>. We do not advertise AVIF, GIF, or PDF until
        those pipelines are verified here. If your browser cannot encode a format, the tool reports
        an error rather than silently uploading the file somewhere else.
      </p>

      <h2>How image processing works</h2>
      <p>
        Each tool runs directly in your browser using the Canvas API, <code>createImageBitmap</code>
        , and standard web platform APIs (plus an on-demand local WebAssembly decoder for HEIC).
        Files are checked against magic-byte signatures, file size, and pixel dimensions, then
        decoded, transformed, and exported as a local blob download. Closing or refreshing the tab
        discards the working copy. No account is required.
      </p>
      <p>
        Optional analytics and advertising remain disabled unless configured with verified consent
        controls. When enabled, analytics only receives allowlisted route, tool, format, and coarse
        outcome events—never filenames, pixels, or EXIF metadata. Full details live in the{" "}
        <Link href={routes.privacy}>Privacy Policy</Link>.
      </p>

      <h2>How the tools are tested</h2>
      <p>
        Before updates are prepared for release, the codebase is verified with automated TypeScript
        and ESLint checks, a unit and component test suite covering file validation, format
        detection, compression search bounds, resizing geometry, and ad/consent safety gates, and a
        headless Chromium verification suite. Our reproducible fixture runner tests real Canvas
        encoding, Fit/Crop/Stretch dimensions, 100 KB / 200 KB target limits, EXIF orientation
        handling and metadata stripping, and rejection of renamed non-image or oversized inputs.
      </p>
      <p>
        All published examples use deterministic, Canvas-generated graphics owned by this project
        rather than third-party stock images or fabricated benchmarks. Because browser encoders
        vary, results on Safari or Firefox can differ slightly from Chromium measurements.
      </p>

      <h2>How content accuracy is maintained</h2>
      <p>
        Every guide and tool description is checked against the actual limits and behavior in code.
        When a tool has a real constraint—such as JPG filling transparent pixels with your chosen
        background color, Favicon Generator stopping at 180 × 180 rather than generating 192/512 PWA
        manifest icons, or multi-file selection processing one download at a time without ZIP
        archiving—we document that limit explicitly rather than overpromising.
      </p>

      <h2>What we do not do</h2>
      <ul>
        <li>We do not upload your images to a server for conversion, resizing, or compression.</li>
        <li>We do not train machine learning models on your files.</li>
        <li>We do not require accounts, sign-ups, or watermarks.</li>
        <li>We do not advertise unsupported formats like AVIF, GIF, or PDF.</li>
        <li>
          We do not claim lossless output when writing lossy formats (JPG and typical WebP exports).
        </li>
      </ul>

      <h2>Limits</h2>
      <p>
        Standard tools accept up to 20 MB per file, up to 10 files per selection (processed one at a
        time), 8192 pixels on a side, and 25 megapixels total. Those boundaries prevent mobile
        browsers and laptops from running out of memory when decoding large camera originals.
      </p>

      <h2>How to report a problem</h2>
      <p>
        If a tool fails on a valid image, produces unexpected dimensions, or displays unclear
        guidance, reach out via the <Link href={routes.contact}>contact page</Link>
        {email ? (
          <>
            {" "}
            or email <a href={`mailto:${email}`}>{email}</a>
          </>
        ) : null}
        . Sharing your browser, device type, input format, and the error text helps us reproduce
        browser-specific encoder quirks without needing your private image file.
      </p>

      <h2>Explore the site</h2>
      <p>
        Browse <Link href="/tools">all available tools</Link>, read the{" "}
        <Link href={routes.guides}>image guides</Link>, or review our{" "}
        <Link href={routes.privacy}>Privacy Policy</Link> and{" "}
        <Link href={routes.terms}>Terms of Use</Link>.
      </p>
    </main>
  );
}
