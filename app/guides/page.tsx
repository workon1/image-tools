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

      <nav aria-label="Guide categories" className="mt-8 flex flex-wrap gap-2">
        {guideCategories.map((category) => (
          <a
            key={category.id}
            href={`#category-${category.id}`}
            className="rounded-full bg-surface px-4 py-2 text-sm font-medium text-accent shadow-[var(--shadow-soft)] hover:underline"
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
              <ul className="mt-6 space-y-6">
                {items.map((guide) => (
                  <li key={guide.slug} className="border-b border-line pb-6">
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="text-xl font-semibold tracking-tight text-ink hover:text-accent"
                    >
                      {guide.title}
                    </Link>
                    <p className="mt-2 text-sm leading-6 text-muted">{guide.description}</p>
                    <p className="mt-2 text-xs text-muted">Updated {guide.updated}</p>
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
