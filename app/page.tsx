import Link from "next/link";
import { FAQ } from "@/components/FAQ";
import { HowItWorks } from "@/components/HowItWorks";
import { JsonLd } from "@/components/JsonLd";
import { PrivacySection } from "@/components/PrivacySection";
import { RichContent } from "@/components/RichContent";
import { SupportedFormats } from "@/components/SupportedFormats";
import { ToolsByCategory } from "@/components/ToolsByCategory";
import { homeContent } from "@/content/hubs";
import { ImageConverterTool } from "@/tools/imageConverter/ImageConverterTool";
import { converterFaq } from "@/tools/imageConverter/faq";
import { createPageMetadata } from "@/lib/seo";
import { faqPageJsonLd } from "@/lib/structuredData";
import { siteConfig } from "@/config/site";

export const metadata = createPageMetadata({
  title: siteConfig.defaultTitle,
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <main id="main" className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-16">
      <JsonLd data={faqPageJsonLd(converterFaq)} />
      <section className="text-center">
        <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-balance text-ink sm:text-6xl">
          Resize, compress and convert images
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted sm:text-lg">
          Free tools to meet an upload limit, set exact pixel dimensions, or change formats. JPG,
          PNG and WebP files are processed on your device—no account needed.
        </p>
        <nav
          aria-label="Choose your image task"
          className="mt-5 flex flex-wrap justify-center gap-3 text-sm"
        >
          <Link
            className="rounded-full bg-surface px-4 py-3 font-medium text-accent hover:underline"
            href="/compress-to-100kb"
          >
            Compress to a size
          </Link>
          <Link
            className="rounded-full bg-surface px-4 py-3 font-medium text-accent hover:underline"
            href="/image-resizer"
          >
            Resize pixels
          </Link>
          <a
            className="rounded-full bg-surface px-4 py-3 font-medium text-accent hover:underline"
            href="#converter"
          >
            Convert formats
          </a>
        </nav>
        <div id="converter" className="mt-6 scroll-mt-24 text-left">
          <ImageConverterTool />
        </div>
      </section>

      <section className="mt-8 text-sm leading-6 text-muted" aria-label="Limits and examples">
        <p>
          Choose up to 10 files, then process and download one at a time. Maximum 20 MB each, 8192
          pixels per side and 25 megapixels. Image processing requires JavaScript and a supported
          browser encoder.
        </p>
        <p className="mt-2">
          For example: reduce a photo for a 100 KB form, fit a landscape graphic into a square, or
          keep transparency by choosing PNG/WebP. JPG replaces transparent areas with your chosen
          background.
        </p>
        <p className="mt-2">
          <Link className="text-accent underline" href="/guides/resizing-vs-compression">
            Resize or compress?
          </Link>
          {" · "}
          <Link className="text-accent underline" href="/guides/image-upload-errors">
            Troubleshoot an upload
          </Link>
          {" · "}
          <Link className="text-accent underline" href="/privacy">
            Website analytics and privacy
          </Link>
        </p>
      </section>
      <div className="mt-16 space-y-16">
        <SupportedFormats />
        <HowItWorks />

        <section>
          <h2 className="text-3xl font-semibold tracking-tight text-ink">Available tools</h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            Convert, resize, crop, compress, and export — each tool runs in your browser.
          </p>
          <div className="mt-8">
            <ToolsByCategory titleTag="h3" />
          </div>
        </section>

        <section>
          <h2 className="text-3xl font-semibold tracking-tight text-ink">Learn the basics</h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            Practical guidance for format choices, compression limits, and private
            processing—written for people who need a clear answer before they upload a file
            somewhere else.
          </p>
          <RichContent sections={homeContent} className="!mt-8 max-w-3xl" />
        </section>

        <section>
          <h2 id="faq" className="text-3xl font-semibold tracking-tight text-ink">
            FAQ
          </h2>
          <p className="mt-3 mb-8 max-w-2xl text-base leading-7 text-muted">
            Common questions about converting images in the browser.
          </p>
          <FAQ items={converterFaq} />
        </section>

        <PrivacySection />
      </div>
    </main>
  );
}
