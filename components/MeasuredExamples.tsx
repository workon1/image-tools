/* eslint-disable @next/next/no-img-element -- static owned examples, fixed dimensions and lazy loaded */
import data from "@/content/exampleResults.json";

type ExampleRow = {
  sample: string;
  inputFormat?: string;
  inputBytes: number;
  output: string;
  outputBytes: number;
  format?: string;
  target?: number;
  width: number;
  height: number;
  quality: number | null;
};

const formatGuides = ["jpg-vs-png-vs-webp", "image-size-for-website-speed"];
const resizeGuides = ["resizing-vs-compression", "blurry-after-resizing"];
const qualityGuides = ["when-resizing-beats-lowering-quality"];
const transparencyGuides = ["why-converting-png-to-jpg-changes-transparency"];
const metadataGuides = ["remove-exif-gps-from-photos", "how-to-verify-image-metadata-is-removed"];

function formatChange(inputBytes: number, outputBytes: number): string {
  if (inputBytes <= 0) return "—";
  const diff = outputBytes - inputBytes;
  if (diff === 0) return "0% (unchanged)";
  const pct = Math.abs((diff / inputBytes) * 100).toFixed(1);
  return diff < 0 ? `-${pct}% smaller` : `+${pct}% larger`;
}

function selectRows(slug: string, rows: ExampleRow[]): ExampleRow[] {
  if (slug === "compress-image-to-100kb") {
    return rows.filter(
      (row) => row.sample === "target-size" || row.sample === "resize-vs-compress",
    );
  }
  if (qualityGuides.includes(slug)) {
    return rows.filter(
      (row) =>
        row.sample === "jpg-quality" ||
        row.sample === "resize-vs-compress" ||
        row.sample === "target-size",
    );
  }
  if (transparencyGuides.includes(slug)) {
    return rows.filter((row) => row.sample === "transparent");
  }
  if (resizeGuides.includes(slug)) {
    return rows.filter((row) => row.sample === "resize-modes");
  }
  if (metadataGuides.includes(slug)) {
    return rows.filter((row) => row.sample === "metadata-removal");
  }
  if (formatGuides.includes(slug)) {
    return rows.filter(
      (row) => row.sample === "texture" || row.sample === "graphic" || row.sample === "transparent",
    );
  }
  return [];
}

export function MeasuredExamples({ slug }: { slug: string }) {
  const target = slug === "compress-image-to-100kb";
  const resize = resizeGuides.includes(slug);
  const formats = formatGuides.includes(slug);
  const quality = qualityGuides.includes(slug);
  const transparency = transparencyGuides.includes(slug);
  const metadata = metadataGuides.includes(slug);
  const validation = slug === "image-upload-errors";

  if (!target && !resize && !formats && !quality && !transparency && !metadata && !validation) {
    return null;
  }

  const results = selectRows(slug, data.results as ExampleRow[]);

  return (
    <section className="mt-12" aria-label="Reproducible examples">
      <h2>Measured browser examples</h2>
      <p>
        Created and measured on {data.measuredOn} in Chromium/Chrome {data.browser} using
        deterministic Canvas-generated fixtures. No camera photograph was used. Actual file sizes
        vary by image content, format, and browser encoder.
      </p>

      {resize ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {["fit", "crop", "stretch"].map((mode) => (
            <figure key={mode}>
              <img
                src={`/examples/resize-${mode}.png`}
                alt={`Generated 1200 by 800 graphic resized to a 400 by 400 square using ${mode}`}
                width={400}
                height={400}
                loading="lazy"
                className="w-full border border-line"
              />
              <figcaption className="mt-2 text-sm">
                <span className="block text-muted">{mode}: 400 × 400 px.</span>
                <a
                  href={`/examples/resize-${mode}.png`}
                  download
                  className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent underline decoration-accent/80 underline-offset-4 hover:text-[#115e59]"
                >
                  <span>Download example</span>
                  <span aria-hidden="true" className="no-underline">
                    ↓
                  </span>
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : null}

      {results.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="text-left">
              Recorded output bytes, dimensions, and size change
            </caption>
            <thead>
              <tr>
                {["Output file", "Original", "Output", "Change", "Dimensions", "Setting"].map(
                  (h) => (
                    <th scope="col" key={h} className="p-2">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.output}>
                  <td className="p-2">
                    <a
                      href={`/examples/${r.output}`}
                      download
                      className="inline-flex min-h-11 items-center gap-1 font-medium text-accent underline decoration-accent/80 underline-offset-4 hover:text-[#115e59]"
                    >
                      <span>{r.output}</span>
                      <span aria-hidden="true" className="no-underline">
                        ↓
                      </span>
                    </a>
                  </td>
                  <td className="p-2">{r.inputBytes.toLocaleString("en-US")} B</td>
                  <td className="p-2">{r.outputBytes.toLocaleString("en-US")} B</td>
                  <td className="p-2">{formatChange(r.inputBytes, r.outputBytes)}</td>
                  <td className="p-2">
                    {r.width} × {r.height}
                  </td>
                  <td className="p-2">
                    {r.quality == null ? "Lossless / exact" : `Quality ${r.quality}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {target || formats || quality || transparency ? (
        <>
          <p className="mt-4">
            Download the generated source fixtures to test in your own browser:{" "}
            <a href="/examples/texture-original.jpg" download>
              textured JPG
            </a>
            ,{" "}
            <a href="/examples/texture.png" download>
              textured PNG
            </a>
            ,{" "}
            <a href="/examples/graphic.png" download>
              flat graphic
            </a>
            ,{" "}
            <a href="/examples/transparent.png" download>
              transparent graphic
            </a>
            .
          </p>
          <figure className="mt-4">
            <img
              src={
                target || quality ? "/examples/texture-100kb.jpg" : "/examples/transparent-blue.jpg"
              }
              width={1200}
              height={800}
              loading="lazy"
              alt={
                target || quality
                  ? "Synthetic texture compressed to under 100,000 bytes; inspect the lost fine detail"
                  : "Transparent graphic converted to JPG with an explicitly selected blue background"
              }
              className="w-full max-w-lg rounded-xl"
            />
            <figcaption className="mt-2">
              {target || quality
                ? "The 100 KB full-resolution version (99,526 B at quality 15) softens fine detail. Resizing to 600 × 400 at quality 80 produced 85,761 B with sharper edges."
                : "JPG has no alpha channel. This example uses an explicitly chosen blue background; PNG and WebP preserve transparency."}
            </figcaption>
          </figure>
        </>
      ) : null}

      {metadata ? (
        <p className="mt-4">
          Fixture check: an EXIF orientation tag (value 6) injected into a 1200 × 800 JPG (733,795
          B) was decoded into upright 800 × 1200 pixels and re-encoded at quality 92 to{" "}
          <a href="/examples/orientation-cleaned.jpg" download>
            orientation-cleaned.jpg
          </a>{" "}
          (631,169 B) with the Exif header completely absent from the output bytes.
        </p>
      ) : null}

      {validation ? (
        <p className="mt-4">
          Validation check: plain text renamed to <code>.jpg</code> with MIME{" "}
          <code>image/jpeg</code>, a 21 MiB file, a 9000 × 1 px image, and an impossible 1-byte
          compression target were all rejected cleanly by the validation and compression pipelines
          in <code>scripts/measure-images.cjs</code>.
        </p>
      ) : null}

      <p className="mt-4 text-sm text-muted">
        Method: deterministic Canvas-generated 1200 × 800 sources processed through the production{" "}
        <code>renderImage</code> and <code>compressToMaxBytes</code> functions. Other browsers
        (Safari, Firefox) may produce slightly different byte counts because each browser supplies
        its own image encoder.
      </p>
    </section>
  );
}
