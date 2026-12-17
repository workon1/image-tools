"use client";

import { useState } from "react";
import { ConversionProgress } from "@/components/ConversionProgress";
import { DownloadButton } from "@/components/DownloadButton";
import { ErrorBanner } from "@/components/ErrorBanner";
import { FileMeta } from "@/components/FileMeta";
import { FormatSelector } from "@/components/FormatSelector";
import { ImagePreview } from "@/components/ImagePreview";
import { ImageUploader } from "@/components/ImageUploader";
import { QualitySlider } from "@/components/QualitySlider";
import { ResultSummary } from "@/components/ResultSummary";
import { SelectedImageList } from "@/components/SelectedImageList";
import { useImageSelection } from "@/hooks/useImageSelection";
import { useKeyedState } from "@/hooks/useKeyedState";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import { track } from "@/lib/analytics";
import { DEFAULT_TARGET_PERCENT, MAX_TARGET_PERCENT, MIN_TARGET_PERCENT } from "@/lib/constants";
import { getErrorCode, getUserErrorMessage } from "@/lib/errors";
import { buildOutputFilename, formatFileSize } from "@/lib/fileUtils";
import { formatToExtension, type ImageFormat } from "@/lib/formatUtils";
import { compressToMaxBytes, targetBytesFromPercent } from "@/lib/imageCompression";
import type { RenderResult } from "@/lib/imageRender";
import { logError } from "@/lib/logger";

const LOSSY_OUTPUTS: ImageFormat[] = ["jpeg", "webp"];
const PNG_OUTPUTS: ImageFormat[] = ["png", "webp", "jpeg"];

export function ImageCompressorTool({
  toolId = "image-compressor",
  lockedInput,
}: {
  toolId?: string;
  lockedInput?: ImageFormat;
}) {
  const selection = useImageSelection({ toolId, lockedInput });
  const { activeImage, beginTask } = selection;
  const originalUrl = useObjectUrl(activeImage?.file ?? null);
  const imageKey = activeImage?.id ?? "none";
  const isPngSource = activeImage?.format === "png" || lockedInput === "png";
  const availableOutputs = isPngSource ? PNG_OUTPUTS : LOSSY_OUTPUTS;
  const defaultOutputFormat: ImageFormat = activeImage?.format ?? lockedInput ?? "jpeg";
  const [outputFormat, setOutputFormat] = useKeyedState<ImageFormat>(
    imageKey,
    defaultOutputFormat,
  );
  const [background, setBackground] = useKeyedState<string>(imageKey, "#ffffff");
  const [targetPercent, setTargetPercent] = useState(DEFAULT_TARGET_PERCENT);
  const [working, setWorking] = useState(false);
  const [result, setResult] = useKeyedState<RenderResult | null>(imageKey, null);
  const resultUrl = useObjectUrl(result?.blob ?? null);
  const targetBytes = activeImage
    ? targetBytesFromPercent(activeImage.file.size, targetPercent)
    : 0;

  async function run() {
    if (!activeImage || working) return;
    const controller = beginTask();
    setWorking(true);
    selection.setErrors([]);
    track("conversion_started", { tool: toolId, output_format: outputFormat });
    try {
      const next = await compressToMaxBytes(activeImage.file, {
        maxBytes: targetBytes,
        outputFormat,
        background,
        width: activeImage.width,
        height: activeImage.height,
        sourceFormat: activeImage.format,
        signal: controller.signal,
      });
      setResult(next);
      track("conversion_completed", { tool: toolId, output_format: outputFormat });
    } catch (error) {
      logError("compress", error);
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
      aria-label="Image compressor"
      aria-busy={working}
      className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-[var(--shadow-soft)]"
    >
      <div className="space-y-6 p-5 sm:p-7">
        <p className="rounded-2xl bg-accent/10 px-4 py-3 text-sm text-muted">
          The slider is a file-size target, not JPEG quality. 50% means we aim for about half the
          original bytes, without going over.
        </p>
        <ErrorBanner messages={selection.errors} />
        {!activeImage ? (
          <ImageUploader
            onFiles={selection.selectFiles}
            disabled={working}
            acceptedFormat={lockedInput}
          />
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
              formats={availableOutputs}
              value={outputFormat}
              onChange={(format) => {
                setOutputFormat(format);
                setResult(null);
              }}
              disabled={working}
              legend="Output format"
            />
            {activeImage.format === "png" && outputFormat === "png" ? (
              <p className="rounded-xl bg-paper px-4 py-3 text-sm text-muted">
                PNG output preserves transparency and avoids lossy JPEG blocking artifacts, but
                browser Canvas does not run OptiPNG/palette quantization. Reaching a smaller byte
                target while keeping .png automatically scales pixel dimensions down (reducing
                resolution), and re-encoding an already compact PNG at full size can make the file
                larger. Choose WebP (keeps transparency) or JPG (removes transparency) above if you
                want smaller bytes at full dimensions.
              </p>
            ) : null}
            {activeImage.format !== outputFormat ? (
              <div className="space-y-3 rounded-xl border border-line bg-paper p-4 text-sm text-muted">
                <p>
                  {outputFormat === "jpeg"
                    ? `Converting ${activeImage.format.toUpperCase()} to JPG uses lossy encoding and removes transparency. Transparent areas are filled with the background color below (white by default).`
                    : `Converting ${activeImage.format.toUpperCase()} to ${outputFormat.toUpperCase()} switches the output container and uses lossy encoding while preserving transparency.`}
                </p>
                {outputFormat === "jpeg" ? (
                  <label className="flex flex-wrap items-center gap-3 text-ink">
                    JPG background for transparent areas
                    <input
                      type="color"
                      value={background}
                      disabled={working}
                      onChange={(event) => {
                        setBackground(event.target.value);
                        setResult(null);
                      }}
                      className="h-10 w-14 rounded border border-line"
                    />
                    <span className="text-xs text-muted">Default: #ffffff</span>
                  </label>
                ) : null}
              </div>
            ) : null}
            <QualitySlider
              value={targetPercent}
              onChange={(value) => {
                setTargetPercent(value);
                setResult(null);
              }}
              disabled={working}
              min={MIN_TARGET_PERCENT}
              max={MAX_TARGET_PERCENT}
              label="Target file size"
              extra={`About ${formatFileSize(targetBytes)}.`}
              hint="We’ll compress until the file is this percent of the original, or as close as possible without going over."
            />
            <ConversionProgress active={working} />
            {result ? (
              <>
                <p className="text-sm text-muted">
                  {result.unchanged
                    ? "Original file already meets the target; returned unchanged without re-encoding (original pixels and metadata kept)."
                    : result.width !== activeImage.width || result.height !== activeImage.height
                      ? `Dimensions scaled from ${activeImage.width} × ${activeImage.height} to ${result.width} × ${result.height} to stay under the target (spatial resolution reduced; not pixel-identical to original).`
                      : `Output resolution matches original (${result.width} × ${result.height}); PNG/canvas redraw re-encodes pixel buffers without JPEG blocking.`}
                </p>
                <ResultSummary
                  originalBytes={activeImage.file.size}
                  convertedBytes={result.byteLength}
                  outputFormat={result.format}
                  width={result.width}
                  height={result.height}
                  targetBytes={targetBytes}
                />
              </>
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
                {working ? "Compressing..." : "Compress Image"}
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
            <ImageUploader
              onFiles={selection.selectFiles}
              disabled={working}
              compact
              acceptedFormat={lockedInput}
            />
          </>
        )}
      </div>
    </section>
  );
}
