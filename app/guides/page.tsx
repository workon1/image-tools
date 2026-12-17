import Link from "next/link";
import { guideCategories, guides } from "@/content/guideManifest";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Image Guides",
  description:
    "Practical guides for compressing, converting, resizing, troubleshooting, and sharing images privately with Image Reshaper.",
  path: "/guides",
});

export default function GuidesIndexPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-4xl font-semibold tracking-tight text-ink">Guides</h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
        Practical, experiment-backed guides for everyday image tasks. Each guide links directly to a
        browser-only tool on Image Reshaper—no account and no upload for conversion.
      </p>

      <nav aria-label="Guide categories" className="mt-8 flex flex-wrap gap-2.5">
        {guideCategories.map((category) => (
          <a
            key={category.id}
            href={`#category-${category.id}`}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-accent shadow-[var(--shadow-soft)] transition-colors hover:border-accent/45 hover:bg-paper hover:text-[#115e59] hover:underline active:bg-line/50"
          >
            {category.label}
          </a>
        ))}
      </nav>

      <div className="mt-12 space-y-14">
        {guideCategories.map((category) => {
          const items = guides.filter((guide) => guide.category === category.id);
          if (items.length === 0) return null;

          return (
            <section
              key={category.id}
              id={`category-${category.id}`}
              aria-labelledby={`heading-${category.id}`}
              className="scroll-mt-24"
            >
              <h2
                id={`heading-${category.id}`}
                className="text-2xl font-semibold tracking-tight text-ink"
              >
                {category.label}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">{category.description}</p>
              <ul className="mt-6 grid gap-4">
                {items.map((guide) => (
                  <li key={guide.slug}>
                    <Link
                      href={`/guides/${guide.slug}`}
                      aria-label={`${guide.title} — Read guide`}
                      className="group block min-h-11 cursor-pointer rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-soft)] transition-all duration-150 hover:-translate-y-0.5 hover:border-accent/45 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-6"
                    >
                      <h3 className="text-xl font-semibold tracking-tight text-accent underline decoration-accent/55 decoration-2 underline-offset-4 transition-colors group-hover:text-[#115e59] group-hover:decoration-[#115e59]">
                        {guide.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-6 text-muted">{guide.description}</p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3">
                        <span className="text-xs text-muted">Updated {guide.updated}</span>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-colors group-hover:text-[#115e59]">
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
          );
        })}
      </div>
    </main>
  );
}
