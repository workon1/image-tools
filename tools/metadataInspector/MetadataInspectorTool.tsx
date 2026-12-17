"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ErrorBanner } from "@/components/ErrorBanner";
import { FileMeta } from "@/components/FileMeta";
import { ImagePreview } from "@/components/ImagePreview";
import { ImageUploader } from "@/components/ImageUploader";
import { SelectedImageList } from "@/components/SelectedImageList";
import { useImageSelection } from "@/hooks/useImageSelection";
import { useKeyedState } from "@/hooks/useKeyedState";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import { track } from "@/lib/analytics";
import { inspectImageMetadata, type MetadataReport } from "@/lib/metadataInspector";

export function MetadataInspectorTool() {
  const selection = useImageSelection({ toolId: "image-metadata-inspector" });
  const { activeImage, setErrors } = selection;
  const previewUrl = useObjectUrl(activeImage?.file ?? null);
  const imageKey = activeImage?.id ?? "none";
  const [report, setReport] = useKeyedState<MetadataReport | null>(imageKey, null);

  useEffect(() => {
    if (!activeImage) return;
    let cancelled = false;
    inspectImageMetadata(activeImage.file)
      .then((next) => {
        if (!cancelled) {
          setReport(next);
          track("conversion_completed", {
            tool: "image-metadata-inspector",
            output_format: activeImage.format,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrors(["Could not inspect this file’s container headers."]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeImage, setErrors, setReport]);

  return (
    <section
      aria-label="Image metadata inspector"
      className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-[var(--shadow-soft)]"
    >
      <div className="space-y-6 p-5 sm:p-7">
        <p className="rounded-2xl bg-accent/10 px-4 py-3 text-sm text-muted">
          Inspects binary JPEG, PNG, and WebP container headers (EXIF, GPS, XMP, ICC, IPTC, and pHYs
          density chunks) directly in browser memory. Nothing is uploaded or logged.
        </p>

        <ErrorBanner messages={selection.errors} />

        {!activeImage ? (
          <ImageUploader onFiles={selection.selectFiles} />
        ) : (
          <>
            <SelectedImageList
              images={selection.images}
              activeIndex={selection.activeIndex}
              onSelect={(index) => selection.setActiveIndex(index)}
            />

            <ImagePreview src={previewUrl} alt="Inspected image preview" label="Preview" />

            <FileMeta
              filename={activeImage.file.name}
              format={activeImage.format}
              bytes={activeImage.file.size}
              width={activeImage.width}
              height={activeImage.height}
            />

            {report ? (
              <div data-testid="metadata-report" className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-line bg-paper/70 p-3.5 text-sm">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">GPS / Location</p>
                    <p
                      className={`mt-1 font-semibold ${
                        report.hasLocationData ? "text-amber-800 dark:text-amber-300" : "text-success"
                      }`}
                    >
                      {report.hasLocationData ? "Detected" : "None found"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-line bg-paper/70 p-3.5 text-sm">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">Camera / EXIF</p>
                    <p
                      className={`mt-1 font-semibold ${
                        report.hasCameraOrExifData ? "text-amber-800 dark:text-amber-300" : "text-success"
                      }`}
                    >
                      {report.hasCameraOrExifData ? "Detected" : "None found"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-line bg-paper/70 p-3.5 text-sm">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">XMP / Text Chunks</p>
                    <p className="mt-1 font-semibold text-ink">
                      {report.hasTextOrXmp ? "Detected" : "None found"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-line bg-paper/70 p-3.5 text-sm">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">Embedded PPI Header</p>
                    <p className="mt-1 font-semibold text-ink">
                      {report.reportedPpi
                        ? `${report.reportedPpi.x} × ${report.reportedPpi.y} ${report.reportedPpi.unit}`
                        : "Not set"}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
                  <h2 className="text-base font-semibold text-ink">
                    Detected Segments &amp; Fields ({report.findings.length})
                  </h2>
                  {report.findings.length === 0 ? (
                    <p className="mt-2 text-sm text-muted">
                      No EXIF, GPS, IPTC, XMP, ICC profile, resolution header, or text metadata chunks
                      were found in this {report.container.toUpperCase()} container.
                    </p>
                  ) : (
                    <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                      {report.findings.map((finding, index) => (
                        <div key={`${finding.key}-${index}`} className="rounded-xl bg-surface p-3">
                          <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                            {finding.category} · {finding.key}
                          </dt>
                          <dd className="mt-1 break-words font-medium text-ink">{finding.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>

                <div className="tool-actions">
                  {(report.hasLocationData || report.hasCameraOrExifData || report.hasTextOrXmp) ? (
                    <Link href="/remove-image-metadata" className="btn-primary">
                      Strip metadata in Remove Image Metadata
                    </Link>
                  ) : null}
                  <button type="button" className="btn-ghost" onClick={selection.reset}>
                    Inspect another image
                  </button>
                </div>
              </div>
            ) : null}

            <ImageUploader onFiles={selection.selectFiles} compact />
          </>
        )}
      </div>
    </section>
  );
}
