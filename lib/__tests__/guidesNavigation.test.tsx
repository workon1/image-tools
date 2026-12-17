import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import GuidesIndexPage from "@/app/guides/page";
import { GuideArticle } from "@/components/GuideArticle";
import { guideContent, guides } from "@/content/guides";

afterEach(() => {
  cleanup();
});

describe("Guides listing and article link discoverability", () => {
  it("renders whole-card single-link guide cards with Read guide cue and no nested anchors", () => {
    render(<GuidesIndexPage />);

    const cardLinks = guides.map((guide) =>
      screen.getByRole("link", { name: `${guide.title} — Read guide` }),
    );
    expect(cardLinks).toHaveLength(guides.length);

    for (const cardLink of cardLinks) {
      expect(cardLink.querySelectorAll("a")).toHaveLength(0);
      expect(within(cardLink).getByText("Read guide")).toBeTruthy();
      expect(cardLink.className).toContain("min-h-11");
    }

    const nav = screen.getByRole("navigation", { name: "Guide categories" });
    const navLinks = within(nav).getAllByRole("link");
    expect(navLinks.length).toBeGreaterThanOrEqual(5);
    for (const link of navLinks) {
      expect(link.className).toContain("min-h-11");
    }
  });

  it("renders clickable official external links, breadcrumb, tool cards, and related cards cleanly", () => {
    const passportGuide = guides.find((g) => g.slug === "passport-photo-size-requirements")!;
    const related = guides.filter((g) => g.slug !== passportGuide.slug).slice(0, 2);

    render(
      <GuideArticle
        guide={passportGuide}
        sections={guideContent[passportGuide.slug]}
        toolLinks={[
          { href: "/application-photo-studio", label: "Application Photo & Signature Studio" },
          { href: "/privacy", label: "Privacy Policy" },
        ]}
        moreGuides={related}
      />,
    );

    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(breadcrumb).getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(within(breadcrumb).getByRole("link", { name: "Guides" }).getAttribute("href")).toBe(
      "/guides",
    );
    expect(screen.getByRole("link", { name: /All guides/i }).getAttribute("href")).toBe("/guides");

    const govUkLink = screen.getByRole("link", {
      name: /https:\/\/www\.gov\.uk\/photos-for-passports/i,
    });
    expect(govUkLink.getAttribute("target")).toBe("_blank");
    expect(govUkLink.getAttribute("rel")).toBe("noopener noreferrer");

    const studioCard = screen.getByRole("link", {
      name: "Application Photo & Signature Studio — Open tool",
    });
    expect(within(studioCard).getByText("Open tool")).toBeTruthy();

    const privacyCard = screen.getByRole("link", {
      name: "Privacy Policy — Read policy",
    });
    expect(within(privacyCard).getByText("Read policy")).toBeTruthy();

    const relatedCard = screen.getByRole("link", { name: `${related[0].title} — Read guide` });
    expect(relatedCard.getAttribute("href")).toBe(`/guides/${related[0].slug}`);
  });

  it("renders downloadable CSV/JSON dataset links cleanly on the benchmark guide", () => {
    const benchmarkGuide = guides.find((g) => g.slug === "browser-image-compression-benchmark")!;
    render(
      <GuideArticle
        guide={benchmarkGuide}
        sections={guideContent[benchmarkGuide.slug]}
        toolLinks={[{ href: "/image-resizer", label: "Image Resizer" }]}
      />,
    );

    const csvLink = screen.getByRole("link", { name: /Download CSV summary/i });
    const jsonLink = screen.getByRole("link", { name: /Download JSON dataset/i });
    expect(csvLink.hasAttribute("download")).toBe(true);
    expect(jsonLink.hasAttribute("download")).toBe(true);
    expect(csvLink.className).toContain("min-h-11");
    expect(jsonLink.className).toContain("min-h-11");
  });
});
