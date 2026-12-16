import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { GuideToolLink } from "@/components/GuideToolLink";
import { MeasuredExamples } from "@/components/MeasuredExamples";
import { JsonLd } from "@/components/JsonLd";
import { RichContent } from "@/components/RichContent";
import type { ContentSection, GuideMeta } from "@/content/types";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/structuredData";

type GuideArticleProps = {
  guide: GuideMeta;
  sections: ContentSection[];
  toolLinks?: { href: string; label: string }[];
  moreGuides?: GuideMeta[];
};

export function GuideArticle({ guide, sections, toolLinks, moreGuides }: GuideArticleProps) {
  return (
    <main id="main" className="prose-page mx-auto w-full flex-1 px-4 py-12 sm:px-6 sm:py-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: guide.title, path: `/guides/${guide.slug}` },
        ])}
      />
      <JsonLd
        data={articleJsonLd({
          title: guide.title,
          description: guide.description,
          path: `/guides/${guide.slug}`,
          updated: guide.updated,
        })}
      />
      <p>
        <Link href="/guides" className="text-sm font-medium text-accent hover:underline">
          ← Guides
        </Link>
      </p>
      <p className="mt-4 text-sm text-muted">
        Maintained by Image Reshaper · Updated <time dateTime={guide.updated}>{guide.updated}</time>
      </p>
      <h1 className="!mt-2 text-4xl font-semibold tracking-tight text-ink">{guide.title}</h1>
      <p className="mt-4 text-base leading-7 text-muted">{guide.description}</p>
      <RichContent sections={sections} className="!mt-10" />
      <MeasuredExamples slug={guide.slug} />
      {guide.slug === "browser-image-compression-benchmark" ? (
        <section className="mt-10 rounded-2xl border border-line bg-surface p-5">
          <h2 className="!mt-0 text-lg font-semibold text-ink">Download raw benchmark data</h2>
          <p className="mt-2 text-sm text-muted">
            Reproducible Chrome 159.0.8154.107 and WebKit 27.2 measurements across 240 target-size
            and quality sweep runs:
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            <li>
              <a
                href="/examples/cross-browser-benchmark-2026.csv"
                download
                className="text-accent underline"
              >
                Download CSV summary (cross-browser-benchmark-2026.csv)
              </a>
            </li>
            <li>
              <a
                href="/examples/cross-browser-benchmark-2026.json"
                download
                className="text-accent underline"
              >
                Download full JSON dataset (cross-browser-benchmark-2026.json)
              </a>
            </li>
          </ul>
        </section>
      ) : null}
      {toolLinks?.length ? (
        <section className="mt-12">
          <h2>Tools used in this guide</h2>
          <ul>
            {toolLinks.map((link) => (
              <li key={link.href}>
                <GuideToolLink href={link.href} guide={guide.slug}>
                  {link.label}
                </GuideToolLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {moreGuides?.length ? (
        <section className="mt-12">
          <h2>Continue reading</h2>
          <ul>
            {moreGuides.map((item) => (
              <li key={item.slug}>
                <Link href={`/guides/${item.slug}`}>{item.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <AdSlot slot="inline" className="mt-16 border-t border-line pt-8" />
    </main>
  );
}
