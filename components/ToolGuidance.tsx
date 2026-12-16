import Link from "next/link";
const guidance: Record<string, { text: string; links: [string, string][] }> = {
  compress: {
    text: "Need a portal limit? Start with the exact byte cap and check minimum dimensions too. Our generated 733,759-byte JPG reached 99,526 bytes at 1200 × 800 (quality 15) in Chrome, while resizing to 600 × 400 at quality 80 yielded 85,761 bytes.",
    links: [
      ["compress-image-to-100kb", "100 KB and 200 KB worked examples"],
      ["when-resizing-beats-lowering-quality", "When resizing beats lowering quality"],
      ["image-upload-errors", "Why an upload can still fail"],
    ],
  },
  resize: {
    text: "For a 1200 × 800 source and a 400 × 400 output, Fit adds padding (11,570 B), Crop removes the side edges (13,047 B), and Stretch changes proportions (12,472 B). The result panel reports the actual output dimensions. Enlarging a source does not restore detail.",
    links: [
      ["resizing-vs-compression", "Compare Fit, Crop and Stretch"],
      ["when-resizing-beats-lowering-quality", "Resize vs lowering JPG quality"],
      ["blurry-after-resizing", "Troubleshoot blur"],
    ],
  },
  convert: {
    text: "For a transparent graphic, choose PNG or WebP to retain transparency. JPG fills transparent areas with your selected color. In our generated transparent graphic example (38,158 B PNG), WebP at quality 80 was 8,554 bytes while keeping alpha; your result can differ.",
    links: [
      ["jpg-vs-png-vs-webp", "Measured format comparison"],
      ["why-converting-png-to-jpg-changes-transparency", "Why PNG to JPG changes transparency"],
      ["image-upload-errors", "Troubleshoot unsupported formats"],
    ],
  },
  metadata: {
    text: "In our Chromium fixture test, a 1200 × 800 JPG (733,795 B) with an injected EXIF orientation tag was re-encoded at quality 92 to upright 800 × 1200 pixels (631,169 B) with the Exif header removed.",
    links: [
      ["remove-exif-gps-from-photos", "What EXIF and GPS data reveals"],
      ["how-to-verify-image-metadata-is-removed", "Verify metadata is removed on your device"],
    ],
  },
};
export function ToolGuidance({ id }: { id: string }) {
  const group = id.includes("compress")
    ? "compress"
    : id === "image-resizer"
      ? "resize"
      : id === "remove-image-metadata"
        ? "metadata"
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
