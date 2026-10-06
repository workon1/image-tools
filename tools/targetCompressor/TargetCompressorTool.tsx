"use client";

import { useState } from "react";
import { ConversionProgress } from "@/components/ConversionProgress";
import { DownloadButton } from "@/components/DownloadButton";
import { ErrorBanner } from "@/components/ErrorBanner";
import { FileMeta } from "@/components/FileMeta";
import { FormatSelector } from "@/components/FormatSelector";
import { ImagePreview } from "@/components/ImagePreview";
import { ImageUploader } from "@/components/ImageUploader";
import { ResultSummary } from "@/components/ResultSummary";
import { SelectedImageList } from "@/components/SelectedImageList";
import { useImageSelection } from "@/hooks/useImageSelection";
import { useKeyedState } from "@/hooks/useKeyedState";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import { track } from "@/lib/analytics";
import { compressToMaxBytes } from "@/lib/imageCompression";
import { getErrorCode, getUserErrorMessage } from "@/lib/errors";
import { buildOutputFilename } from "@/lib/fileUtils";
import { formatToExtension, type ImageFormat } from "@/lib/formatUtils";
import type { RenderResult } from "@/lib/imageRender";
import { logError } from "@/lib/logger";

type TargetCompressorToolProps = {
  maxBytes: number;
  toolId: string;
};

export function TargetCompressorTool({ maxBytes, toolId }: TargetCompressorToolProps) {
  const selection = useImageSelection({ toolId });
  const { activeImage, beginTask } = selection;
  const originalUrl = useObjectUrl(activeImage?.file ?? null);
  const imageKey = activeImage?.id ?? "none";
  const [outputFormat, setOutputFormat] = useKeyedState<ImageFormat>(imageKey, "jpeg");
  const [targetBytes, setTargetBytes] = useState(maxBytes);
  const [attempt, setAttempt] = useState(0);
  const [working, setWorking] = useState(false);
  const [result, setResult] = useKeyedState<RenderResult | null>(imageKey, null);
  const resultUrl = useObjectUrl(result?.blob ?? null);

  async function run() {
    if (!activeImage || working) return;
    const controller = beginTask();
    setWorking(true);
    setResult(null);
    setAttempt(0);
    selection.setErrors([]);
    track("conversion_started", { tool: toolId, output_format: outputFormat });
    try {
      const next = await compressToMaxBytes(activeImage.file, {
        maxBytes: targetBytes,
        onProgress: setAttempt,
        outputFormat,
        width: activeImage.width,
        height: activeImage.height,
        sourceFormat: activeImage.format,
        signal: controller.signal,
      });
      setResult(next);
      track("conversion_completed", { tool: toolId, output_format: outputFormat });
    } catch (error) {
      logError("target-compress", error);
      if (getErrorCode(error) !== "cancelled") {
        selection.setErrors([getUserErrorMessage(error)]);
        track("conversion_failed", { tool: toolId, reason: getErrorCode(error) });
      }
    } finally {
      setWorking(false);
    }
  }

  return (
    <section
      aria-label={`Compress to ${`${targetBytes / 1000} KB`}`}
      aria-busy={working}
      className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-[var(--shadow-soft)]"
    >
      <div className="space-y-6 p-5 sm:p-7">
        <p className="rounded-2xl bg-accent/10 px-4 py-3 text-sm text-muted">
          We try lower quality, then smaller dimensions, aiming for {`${targetBytes / 1000} KB`} or
          smaller. JPG and WebP work best for a size cap.
        </p>
        <label className="block text-sm font-medium">
          Target file size
          <select
            value={targetBytes}
            disabled={working}
            className="ml-3 rounded-xl border border-line p-3"
            onChange={(event) => {
              setTargetBytes(Number(event.target.value));
              setResult(null);
            }}
          >
            <option value={100000}>100 KB (100,000 bytes)</option>
            <option value={200000}>200 KB (200,000 bytes)</option>
            <option value={500000}>500 KB (500,000 bytes)</option>
          </select>
        </label>
        <p className="text-sm text-muted">
          PNG input is converted to JPG or WebP here. PNG quality does not work like lossy
          compression. Check any minimum pixel dimensions required by your upload form.
        </p>
        <ErrorBanner messages={selection.errors} />
        {!activeImage ? (
          <ImageUploader onFiles={selection.selectFiles} disabled={working} />
        ) : (
          <>
            <SelectedImageList
              images={selection.images}
              activeIndex={selection.activeIndex}
              onSelect={(index) => {
                selection.setActiveIndex(index);
                setResult(null);
              }}
            />
            <div className="grid gap-4 lg:grid-cols-2">
              <ImagePreview src={originalUrl} alt="Original image" label="Original" />
              <ImagePreview src={resultUrl} alt="Compressed image" label="Compressed" />
            </div>
            <FileMeta
              filename={activeImage.file.name}
              format={activeImage.format}
              bytes={activeImage.file.size}
              width={activeImage.width}
              height={activeImage.height}
            />
            <FormatSelector
              formats={["jpeg", "webp"]}
              value={outputFormat}
              onChange={(format) => {
                setOutputFormat(format);
                setResult(null);
              }}
              disabled={working}
              legend="Output format"
            />
            <ConversionProgress active={working} />
            {working ? (
              <p role="status" className="text-sm text-muted">
                Testing encoding {attempt} (up to 70 attempts).{" "}
                <button className="underline" onClick={selection.cancelTask}>
                  Cancel
                </button>
              </p>
            ) : null}
            {result ? (
              <p className="text-sm text-muted">
                {result.unchanged
                  ? "Original file already meets the target; no re-encoding or metadata removal was performed."
                  : `Re-encoded at quality ${result.quality ?? "automatic"}%. ${result.width === activeImage.width && result.height === activeImage.height ? "Pixel dimensions preserved." : `Dimensions reduced from ${activeImage.width} × ${activeImage.height} to ${result.width} × ${result.height}.`}`}
              </p>
            ) : null}
            {result ? (
              <ResultSummary
                originalBytes={activeImage.file.size}
                convertedBytes={result.byteLength}
                outputFormat={result.format}
                width={result.width}
                height={result.height}
                targetBytes={targetBytes}
              />
            ) : null}
            <div className="tool-actions">
              {result ? (
                <DownloadButton
                  blob={result.blob}
                  filename={buildOutputFilename(
                    activeImage.file.name,
                    formatToExtension(result.format),
                  )}
                  outputFormat={result.format}
                />
              ) : null}
              <button
                type="button"
                className={result ? "btn-secondary" : "btn-primary"}
                onClick={run}
                disabled={working}
              >
                {working ? "Compressing..." : `Compress to ${`${targetBytes / 1000} KB`}`}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={selection.reset}
                disabled={working}
              >
                Start over
              </button>
            </div>
            <ImageUploader onFiles={selection.selectFiles} disabled={working} compact />
          </>
        )}
      </div>
    </section>
  );
}
