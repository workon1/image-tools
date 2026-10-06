import Link from "next/link";
const guidance: Record<string, { text: string; links: [string, string][] }> = {
  compress: {
    text: "Need a portal limit? Start with the exact byte cap and check minimum dimensions too. Our generated 733,759-byte JPG reached 99,526 bytes at 1200 × 800 in the measured Chrome run; that result is source-specific and uses lossy quality 15.",
    links: [
      ["compress-image-to-100kb", "100 KB and 200 KB worked examples"],
      ["image-upload-errors", "Why an upload can still fail"],
    ],
  },
  resize: {
    text: "For a 1200 × 800 source and a 400 × 400 output, Fit adds padding, Crop removes the side edges, and Stretch changes proportions. The result panel reports the actual output dimensions. Enlarging a source does not restore detail.",
    links: [
      ["resizing-vs-compression", "Compare Fit, Crop and Stretch"],
      ["blurry-after-resizing", "Troubleshoot blur"],
    ],
  },
  convert: {
    text: "For a transparent graphic, choose PNG or WebP to retain transparency. JPG fills transparent areas with your selected color. In our generated graphic example, WebP at quality 80 was 8,442 bytes versus the 38,173-byte PNG source; your result can differ.",
    links: [
      ["jpg-vs-png-vs-webp", "Measured format comparison"],
      ["image-upload-errors", "Troubleshoot unsupported formats"],
    ],
  },
};
export function ToolGuidance({ id }: { id: string }) {
  const group = id.includes("compress")
    ? "compress"
    : id === "image-resizer"
      ? "resize"
      : id === "image-converter" || /^(jpg|png|webp)-to-/.test(id)
        ? "convert"
        : null;
  if (!group) return null;
  const item = guidance[group];
  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="text-xl font-semibold">A worked example and help</h2>
      <p className="mt-3 leading-7 text-muted">{item.text}</p>
      <ul className="mt-4 space-y-2">
        {item.links.map(([slug, label]) => (
          <li key={slug}>
            <Link className="text-accent underline" href={`/guides/${slug}`}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
