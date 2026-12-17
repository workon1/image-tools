import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { GuideToolLink } from "@/components/GuideToolLink";
import { MeasuredExamples } from "@/components/MeasuredExamples";
import { JsonLd } from "@/components/JsonLd";
import { RichContent } from "@/components/RichContent";
import type { ContentSection, GuideMeta } from "@/content/types";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/structuredData";
import { tools } from "@/tools/registry";

const toolByHref = new Map(tools.map((tool) => [tool.href, tool]));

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex flex-wrap items-center gap-1 list-none pl-0 text-sm text-muted">
            <li className="mt-0 list-none">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-lg px-2 font-medium text-accent underline decoration-accent/80 decoration-[1.5px] underline-offset-4 transition-colors hover:bg-surface hover:text-[#115e59] hover:decoration-[#115e59]"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="mt-0 list-none text-muted/70">
              /
            </li>
            <li className="mt-0 list-none">
              <Link
                href="/guides"
                className="inline-flex min-h-11 items-center rounded-lg px-2 font-medium text-accent underline decoration-accent/80 decoration-[1.5px] underline-offset-4 transition-colors hover:bg-surface hover:text-[#115e59] hover:decoration-[#115e59]"
              >
                Guides
              </Link>
            </li>
            <li aria-hidden="true" className="mt-0 list-none text-muted/70">
              /
            </li>
            <li
              aria-current="page"
              className="mt-0 max-w-xs truncate pl-1 font-medium text-ink sm:max-w-sm"
              title={guide.title}
            >
              {guide.title}
            </li>
          </ol>
        </nav>
        <Link
          href="/guides"
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-accent no-underline shadow-[var(--shadow-soft)] transition-colors hover:border-accent/45 hover:text-[#115e59] active:bg-paper"
        >
          <span aria-hidden="true">←</span>
          <span>All guides</span>
        </Link>
      </div>
      <p className="mt-4 text-sm text-muted">
        Maintained by Image Reshaper · Updated <time dateTime={guide.updated}>{guide.updated}</time>
      </p>
      <h1 className="!mt-2 text-4xl font-semibold tracking-tight text-ink">{guide.title}</h1>
      <p className="mt-4 text-base leading-7 text-muted">{guide.description}</p>
      <RichContent sections={sections} className="!mt-10" />
      <MeasuredExamples slug={guide.slug} />
      {guide.slug === "browser-image-compression-benchmark" ? (
        <section
          aria-label="Download raw benchmark datasets"
          className="mt-10 rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6"
        >
          <h2 className="mt-0 text-lg font-semibold text-ink">Download raw benchmark data</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Reproducible Chrome 159.0.8154.107 and WebKit 27.2 measurements across 240 target-size
            and quality sweep runs:
          </p>
          <ul className="mt-4 grid gap-3 list-none pl-0 sm:grid-cols-2">
            <li className="list-none">
              <a
                href="/examples/cross-browser-benchmark-2026.csv"
                download
                className="group flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-2xl border border-line bg-paper/70 px-3.5 py-3 text-sm font-semibold text-accent no-underline transition-colors hover:border-accent/45 hover:bg-paper hover:text-[#115e59] active:bg-line/50"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 rounded-md bg-accent/10 px-2 py-0.5 font-mono text-xs font-bold text-accent">
                    CSV
                  </span>
                  <span className="underline decoration-accent/60 underline-offset-4 group-hover:decoration-[#115e59]">
                    Download CSV summary
                  </span>
                </span>
                <span aria-hidden="true" className="shrink-0 text-base">
                  ↓
                </span>
              </a>
            </li>
            <li className="list-none">
              <a
                href="/examples/cross-browser-benchmark-2026.json"
                download
                className="group flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-2xl border border-line bg-paper/70 px-3.5 py-3 text-sm font-semibold text-accent no-underline transition-colors hover:border-accent/45 hover:bg-paper hover:text-[#115e59] active:bg-line/50"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 rounded-md bg-accent/10 px-2 py-0.5 font-mono text-xs font-bold text-accent">
                    JSON
                  </span>
                  <span className="underline decoration-accent/60 underline-offset-4 group-hover:decoration-[#115e59]">
                    Download JSON dataset
                  </span>
                </span>
                <span aria-hidden="true" className="shrink-0 text-base">
                  ↓
                </span>
              </a>
            </li>
          </ul>
        </section>
      ) : null}
      {toolLinks?.length ? (
        <section aria-labelledby="guide-tools-heading" className="mt-12">
          <h2 id="guide-tools-heading" className="text-xl font-semibold tracking-tight text-ink">
            Tools used in this guide
          </h2>
          <ul className="mt-4 grid gap-3 list-none pl-0 sm:grid-cols-2">
            {toolLinks.map((link) => {
              const registered = toolByHref.get(link.href);
              const isPolicyLink = link.href === "/privacy";
              const ctaText = isPolicyLink ? "Read policy" : "Open tool";
              const description =
                registered?.description ??
                (isPolicyLink
                  ? "Review how browser-only processing and privacy safeguards work."
                  : "Process images directly inside your browser with zero uploads.");

              return (
                <li key={link.href} className="list-none">
                  <GuideToolLink
                    href={link.href}
                    guide={guide.slug}
                    ariaLabel={`${link.label} — ${ctaText}`}
                    className="group flex min-h-11 h-full cursor-pointer flex-col justify-between gap-3 rounded-3xl border border-line bg-surface p-5 no-underline shadow-[var(--shadow-soft)] transition-all duration-150 hover:-translate-y-0.5 hover:border-accent/45 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <div>
                      <span className="block text-base font-semibold text-accent underline decoration-accent/55 decoration-[1.5px] underline-offset-4 transition-colors group-hover:text-[#115e59] group-hover:decoration-[#115e59]">
                        {link.label}
                      </span>
                      <p className="mt-1.5 text-sm leading-6 text-muted no-underline">
                        {description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-colors group-hover:text-[#115e59]">
                      {ctaText}
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-150 group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </span>
                  </GuideToolLink>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      {moreGuides?.length ? (
        <section aria-labelledby="guide-related-heading" className="mt-12">
          <h2 id="guide-related-heading" className="text-xl font-semibold tracking-tight text-ink">
            Continue reading
          </h2>
          <ul className="mt-4 grid gap-3 list-none pl-0 sm:grid-cols-2">
            {moreGuides.map((item) => (
              <li key={item.slug} className="list-none">
                <Link
                  href={`/guides/${item.slug}`}
                  aria-label={`${item.title} — Read guide`}
                  className="group flex min-h-11 h-full cursor-pointer flex-col justify-between gap-3 rounded-3xl border border-line bg-surface p-5 no-underline shadow-[var(--shadow-soft)] transition-all duration-150 hover:-translate-y-0.5 hover:border-accent/45 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <div>
                    <span className="block text-base font-semibold leading-snug text-accent underline decoration-accent/55 decoration-[1.5px] underline-offset-4 transition-colors group-hover:text-[#115e59] group-hover:decoration-[#115e59]">
                      {item.title}
                    </span>
                    <p className="mt-1.5 text-sm leading-6 text-muted no-underline">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-line/70 pt-2.5 text-xs text-muted">
                    <span>Updated {item.updated}</span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent transition-colors group-hover:text-[#115e59]">
                      Read guide
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-150 group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <AdSlot slot="inline" className="mt-16 border-t border-line pt-8" />
    </main>
  );
}
