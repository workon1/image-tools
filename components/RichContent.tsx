import type { ReactNode } from "react";
import type { ContentSection, ContentTable } from "@/content/types";

const INLINE_URL_OR_DATASET_RE =
  /(https:\/\/[^\s)]+|\/examples\/cross-browser-benchmark-2026\.(?:json|csv))/g;

function renderTextWithLinks(text: string): ReactNode {
  if (!text.includes("https://") && !text.includes("/examples/")) {
    return text;
  }

  const parts = text.split(INLINE_URL_OR_DATASET_RE);
  return parts.map((part, idx) => {
    if (part.startsWith("https://")) {
      return (
        <a
          key={`ext-${idx}`}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="inline break-all font-medium text-accent underline decoration-accent/80 decoration-[1.5px] underline-offset-4 transition-colors hover:text-[#115e59] hover:decoration-[#115e59]"
        >
          <span>{part}</span>
          <span aria-hidden="true" className="ml-1 inline-block text-xs no-underline">
            ↗
          </span>
          <span className="sr-only"> (opens official external website in a new tab)</span>
        </a>
      );
    }

    if (part.startsWith("/examples/")) {
      return (
        <a
          key={`dl-${idx}`}
          href={part}
          download
          className="inline-flex items-baseline gap-1 font-medium text-accent underline decoration-accent/80 decoration-[1.5px] underline-offset-4 transition-colors hover:text-[#115e59] hover:decoration-[#115e59]"
        >
          <code className="text-xs">{part}</code>
          <span aria-hidden="true" className="text-xs no-underline">
            ↓
          </span>
          <span className="sr-only"> (download benchmark file)</span>
        </a>
      );
    }

    return part;
  });
}

type RichContentProps = {
  sections: ContentSection[];
  className?: string;
};

function ContentTableBlock({ table }: { table: ContentTable }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
        {table.caption ? (
          <caption className="mb-2 text-left text-sm text-muted">{table.caption}</caption>
        ) : null}
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="border-b border-line pb-2 pr-4 font-semibold text-ink"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="border-b border-line/60 py-2 pr-4 text-muted">
                  {renderTextWithLinks(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Long-form educational copy for tool and guide pages. Kept as plain sections
 * so AdSense reviewers and search engines see real paragraphs, not only a UI.
 */
export function RichContent({ sections, className = "" }: RichContentProps) {
  if (sections.length === 0) return null;

  return (
    <div className={`prose-page mt-16 max-w-none space-y-10 ${className}`}>
      {sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={`${section.heading}-p-${index}`}>{renderTextWithLinks(paragraph)}</p>
          ))}
          {section.steps?.length ? (
            <ol className="mt-3 list-decimal space-y-1 pl-5 leading-relaxed text-muted">
              {section.steps.map((step, index) => (
                <li key={`${section.heading}-s-${index}`}>{renderTextWithLinks(step)}</li>
              ))}
            </ol>
          ) : null}
          {section.bullets?.length ? (
            <ul>
              {section.bullets.map((item, index) => (
                <li key={`${section.heading}-b-${index}`}>{renderTextWithLinks(item)}</li>
              ))}
            </ul>
          ) : null}
          {section.table ? <ContentTableBlock table={section.table} /> : null}
        </section>
      ))}
    </div>
  );
}
