"use client";

import { useState } from "react";
import { ConversionProgress } from "@/components/ConversionProgress";
import { DimensionInputs } from "@/components/DimensionInputs";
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
import {
  getPublishedApplicationPresets,
  type ApplicationDocumentKind,
} from "@/lib/applicationPresets";
import {
  clampKbToBytes,
  processAndVerifyApplicationAsset,
  type StudioProcessResult,
} from "@/lib/applicationStudio";
import { getErrorCode, getUserErrorMessage } from "@/lib/errors";
import { buildOutputFilename, formatFileSize } from "@/lib/fileUtils";
import { formatToExtension, IMAGE_FORMATS, type ImageFormat } from "@/lib/formatUtils";
import { logError } from "@/lib/logger";
import { clampDimension, linkedHeight, linkedWidth } from "@/lib/resizeUtils";

const DEFAULT_WIDTH: Record<ApplicationDocumentKind, number> = {
  photograph: 413,
  signature: 600,
};

const DEFAULT_HEIGHT: Record<ApplicationDocumentKind, number> = {
  photograph: 531,
  signature: 200,
};

const DEFAULT_MIN_KB: Record<ApplicationDocumentKind, number> = {
  photograph: 20,
  signature: 10,
};

const DEFAULT_MAX_KB: Record<ApplicationDocumentKind, number> = {
  photograph: 200,
  signature: 50,
};

export function ApplicationStudioTool() {
  const publishedPresets = getPublishedApplicationPresets();
  const selection = useImageSelection({ toolId: "application-photo-studio" });
  const { activeImage, beginTask } = selection;
  const originalUrl = useObjectUrl(activeImage?.file ?? null);
  const imageKey = activeImage?.id ?? "none";

  const [documentKind, setDocumentKind] = useState<ApplicationDocumentKind>("photograph");
  const [width, setWidth] = useState<number>(DEFAULT_WIDTH.photograph);
  const [height, setHeight] = useState<number>(DEFAULT_HEIGHT.photograph);
  const [lockAspect, setLockAspect] = useKeyedState(imageKey, false);
  const [resizeMode, setResizeMode] = useState<"crop" | "fit" | "stretch">("crop");
  const [minKb, setMinKb] = useState<number>(DEFAULT_MIN_KB.photograph);
  const [maxKb, setMaxKb] = useState<number>(DEFAULT_MAX_KB.photograph);
  const [outputFormat, setOutputFormat] = useKeyedState<ImageFormat>(imageKey, "jpeg");
  const [cleanupSignaturePaper, setCleanupSignaturePaper] = useState(false);

  const [selfChecks, setSelfChecks] = useState({
    backgroundClean: false,
    framingCorrect: false,
    noProhibitedEdits: false,
    notReplacingLiveCapture: false,
  });

  const [working, setWorking] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [studioResult, setStudioResult] = useKeyedState<StudioProcessResult | null>(imageKey, null);
  const resultUrl = useObjectUrl(studioResult?.result.blob ?? null);

  function switchKind(next: ApplicationDocumentKind) {
    setDocumentKind(next);
    setWidth(DEFAULT_WIDTH[next]);
    setHeight(DEFAULT_HEIGHT[next]);
    setMinKb(DEFAULT_MIN_KB[next]);
    setMaxKb(DEFAULT_MAX_KB[next]);
    setResizeMode(next === "photograph" ? "crop" : "fit");
    if (next === "photograph") {
      setCleanupSignaturePaper(false);
    }
    setStudioResult(null);
  }

  function handleWidthChange(next: number) {
    const clamped = clampDimension(next);
    setWidth(clamped);
    if (activeImage && lockAspect) {
      setHeight(clampDimension(linkedHeight(clamped, activeImage.width, activeImage.height)));
    }
    setStudioResult(null);
  }

  function handleHeightChange(next: number) {
    const clamped = clampDimension(next);
    setHeight(clamped);
    if (activeImage && lockAspect) {
      setWidth(clampDimension(linkedWidth(clamped, activeImage.width, activeImage.height)));
    }
    setStudioResult(null);
  }

  async function run() {
    if (!activeImage || working) return;
    const controller = beginTask();
    setWorking(true);
    setAttempt(0);
    setStudioResult(null);
    selection.setErrors([]);
    track("conversion_started", { tool: "application-photo-studio", output_format: outputFormat });

    try {
      const next = await processAndVerifyApplicationAsset(activeImage.file, {
        documentKind,
        outputFormat,
        targetWidth: width,
        targetHeight: height,
        resizeMode: lockAspect ? "stretch" : resizeMode,
        minBytes: clampKbToBytes(minKb, 0),
        maxBytes: clampKbToBytes(maxKb, 0),
        cleanupSignaturePaper,
        onProgress: setAttempt,
        signal: controller.signal,
      });
      setStudioResult(next);
      track("conversion_completed", { tool: "application-photo-studio", output_format: outputFormat });
    } catch (error) {
      logError("application-studio", error);
      if (getErrorCode(error) !== "cancelled") {
        selection.setErrors([getUserErrorMessage(error)]);
        track("conversion_failed", {
          tool: "application-photo-studio",
          reason: getErrorCode(error),
        });
      }
    } finally {
      setWorking(false);
    }
  }

  return (
    <section
      aria-label="Application photo and signature studio"
      aria-busy={working}
      className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-[var(--shadow-soft)]"
    >
      <div className="space-y-6 p-5 sm:p-7">
        <div className="rounded-2xl bg-accent/10 px-4 py-3 text-sm leading-6 text-muted">
          <p className="font-medium text-ink">
            Generic custom-requirements mode{" "}
            {publishedPresets.length === 0 ? "(authority presets pending verification)" : ""}
          </p>
          <p className="mt-1">
            Enter the exact pixel dimensions and file-size bounds stated in your current official
            application notice. Images stay in your browser and are never uploaded.
          </p>
        </div>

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
                setStudioResult(null);
              }}
            />

            <div className="grid gap-4 lg:grid-cols-2">
              <ImagePreview src={originalUrl} alt="Original upload" label="Original" />
              <ImagePreview
                src={resultUrl}
                alt="Prepared application file"
                label={studioResult ? "Prepared output" : "Result"}
              />
            </div>

            <FileMeta
              filename={activeImage.file.name}
              format={activeImage.format}
              width={activeImage.width}
              height={activeImage.height}
              bytes={activeImage.file.size}
            />

            <div className="grid gap-6 border-t border-line pt-6 lg:grid-cols-2">
              <div className="space-y-4">
                <fieldset>
                  <legend className="text-sm font-medium text-ink">Document type</legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(["photograph", "signature"] as ApplicationDocumentKind[]).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => switchKind(kind)}
                        className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
                          documentKind === kind
                            ? "border-accent bg-accent/10 text-ink"
                            : "border-line bg-paper text-muted hover:text-ink"
                        }`}
                      >
                        {kind === "photograph" ? "Photograph" : "Signature"}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {documentKind === "photograph" ? (
                  <p className="rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-950">
                    Live capture notice: Portals requiring live webcam or mobile camera capture
                    (for example SSC, UPSC, and NTA notices) do not let a prepared upload replace
                    mandatory live capture. Do not photograph a printed image for live capture.
                  </p>
                ) : null}

                <DimensionInputs
                  width={width}
                  height={height}
                  lockAspect={lockAspect}
                  onWidthChange={handleWidthChange}
                  onHeightChange={handleHeightChange}
                  onLockChange={(checked) => {
                    setLockAspect(checked);
                    setStudioResult(null);
                  }}
                  disabled={working}
                />

                {!lockAspect ? (
                  <label className="block text-sm font-medium text-ink">
                    Aspect handling
                    <select
                      value={resizeMode}
                      onChange={(event) => {
                        setResizeMode(event.target.value as "crop" | "fit" | "stretch");
                        setStudioResult(null);
                      }}
                      disabled={working}
                      className="mt-2 block w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                    >
                      <option value="crop">Center crop (preserves proportions)</option>
                      <option value="fit">Fit inside white canvas (no cropping)</option>
                      <option value="stretch">Stretch to exact width and height</option>
                    </select>
                  </label>
                ) : null}
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-sm font-medium text-ink">
                    Min size (KB)
                    <input
                      type="number"
                      min={0}
                      max={20000}
                      value={minKb}
                      disabled={working}
                      onChange={(event) => {
                        setMinKb(Math.max(0, Number(event.target.value) || 0));
                        setStudioResult(null);
                      }}
                      className="mt-2 block w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                    <span className="mt-1 block text-xs font-normal text-muted">
                      {minKb > 0 ? `${clampKbToBytes(minKb).toLocaleString()} B minimum` : "No minimum"}
                    </span>
                  </label>

                  <label className="block text-sm font-medium text-ink">
                    Max size (KB)
                    <input
                      type="number"
                      min={0}
                      max={20000}
                      value={maxKb}
                      disabled={working}
                      onChange={(event) => {
                        setMaxKb(Math.max(0, Number(event.target.value) || 0));
                        setStudioResult(null);
                      }}
                      className="mt-2 block w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                    <span className="mt-1 block text-xs font-normal text-muted">
                      {maxKb > 0
                        ? `${clampKbToBytes(maxKb).toLocaleString()} B decimal cap`
                        : "No maximum"}
                    </span>
                  </label>
                </div>

                <FormatSelector
                  value={outputFormat}
                  onChange={(fmt) => {
                    setOutputFormat(fmt);
                    setStudioResult(null);
                  }}
                  formats={IMAGE_FORMATS}
                  disabled={working}
                  legend="Output format"
                />

                {documentKind === "signature" ? (
                  <div className="rounded-xl border border-line bg-paper p-3 text-sm">
                    <label className="flex items-start gap-2.5 font-medium text-ink">
                      <input
                        type="checkbox"
                        checked={cleanupSignaturePaper}
                        disabled={working}
                        onChange={(event) => {
                          setCleanupSignaturePaper(event.target.checked);
                          setStudioResult(null);
                        }}
                        className="mt-1 h-4 w-4 rounded border-line"
                      />
                      <span>Clean light paper background (preserve ink strokes)</span>
                    </label>
                    <p className="mt-1 pl-6 text-xs leading-5 text-muted">
                      Brightens dim paper tones toward white without thresholding ink strokes.
                      Inspect the preview at 100% zoom and only enable if your form allows scan
                      cleanup. Never apply background alteration to identity photos.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={run}
                disabled={working}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent/90 disabled:opacity-50"
              >
                {working ? "Preparing..." : `Prepare ${documentKind}`}
              </button>

              <button
                type="button"
                onClick={() => {
                  selection.reset();
                  setStudioResult(null);
                }}
                disabled={working}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 py-2 text-sm font-medium text-muted transition hover:text-ink"
              >
                Start over
              </button>
            </div>

            <ConversionProgress active={working} />
            {working ? (
              <p role="status" className="text-sm text-muted">
                Testing quality pass {attempt}...{" "}
                <button type="button" className="underline" onClick={selection.cancelTask}>
                  Cancel
                </button>
              </p>
            ) : null}

            {studioResult ? (
              <div className="space-y-4">
                {studioResult.failureCategory !== "none" ? (
                  <div
                    role="status"
                    className="rounded-2xl border border-amber-600/40 bg-amber-500/10 p-4 text-sm text-ink"
                  >
                    <p className="font-semibold text-amber-800 dark:text-amber-300">
                      FAIL — Output did not satisfy every portal requirement (
                      {studioResult.failureCategory === "mathematically_impossible"
                        ? "Mathematically impossible constraint"
                        : "Browser encoder / search limit"}
                      ).
                    </p>
                    {studioResult.failureSummary ? (
                      <p className="mt-1">{studioResult.failureSummary}</p>
                    ) : null}
                    {studioResult.note ? <p className="mt-1 text-muted">{studioResult.note}</p> : null}
                  </div>
                ) : (
                  <ResultSummary
                    originalBytes={activeImage.file.size}
                    convertedBytes={studioResult.result.byteLength}
                    outputFormat={studioResult.result.format}
                    width={studioResult.result.width}
                    height={studioResult.result.height}
                    targetBytes={clampKbToBytes(maxKb) || undefined}
                  />
                )}

                <div className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
                  <h3 className="text-base font-semibold text-ink">Validation checklist</h3>
                  <ul className="mt-3 space-y-2 text-sm">
                    <li className="flex items-center justify-between gap-2">
                      <span className="text-muted">Output format</span>
                      <span
                        className={
                          studioResult.checklist.formatMatches
                            ? "font-medium text-emerald-700"
                            : "font-medium text-rose-700"
                        }
                      >
                        {studioResult.checklist.formatMatches
                          ? `PASS (${studioResult.result.format.toUpperCase()})`
                          : "FAIL"}
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-2">
                      <span className="text-muted">Exact pixel dimensions</span>
                      <span
                        className={
                          studioResult.checklist.dimensionsMatch
                            ? "font-medium text-emerald-700"
                            : "font-medium text-rose-700"
                        }
                      >
                        {studioResult.checklist.dimensionsMatch
                          ? `PASS (${studioResult.result.width} × ${studioResult.result.height})`
                          : "FAIL"}
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-2">
                      <span className="text-muted">File size range</span>
                      <span
                        className={
                          studioResult.checklist.withinSizeRange
                            ? "font-medium text-emerald-700"
                            : "font-medium text-rose-700"
                        }
                      >
                        {studioResult.checklist.withinSizeRange
                          ? `PASS (${formatFileSize(studioResult.result.byteLength)}, ${studioResult.result.byteLength.toLocaleString()} B)`
                          : studioResult.checklist.belowMinBytes
                            ? `BELOW MIN (${studioResult.result.byteLength.toLocaleString()} B)`
                            : `ABOVE MAX (${studioResult.result.byteLength.toLocaleString()} B)`}
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-2">
                      <span className="text-muted">Camera EXIF / GPS metadata</span>
                      <span className="font-medium text-emerald-700">
                        {studioResult.checklist.metadataStripped ? "STRIPPED" : "CHECK"}
                      </span>
                    </li>
                  </ul>

                  <div className="mt-4 space-y-2 border-t border-line pt-4 text-xs text-muted">
                    <p className="font-medium text-ink">Manual verification before portal upload:</p>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selfChecks.backgroundClean}
                        onChange={(e) =>
                          setSelfChecks((s) => ({ ...s, backgroundClean: e.target.checked }))
                        }
                      />
                      <span>
                        {documentKind === "photograph"
                          ? "Plain white or light background with no harsh shadows or extra people"
                          : "Plain unlined white paper background; ink strokes remain unbroken"}
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selfChecks.framingCorrect}
                        onChange={(e) =>
                          setSelfChecks((s) => ({ ...s, framingCorrect: e.target.checked }))
                        }
                      />
                      <span>
                        {documentKind === "photograph"
                          ? "Face centered, eyes open, no tilted head, cap, mask, or dark glasses"
                          : "Handwritten in continuous running script (not ALL CAPS unless required)"}
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selfChecks.noProhibitedEdits}
                        onChange={(e) =>
                          setSelfChecks((s) => ({ ...s, noProhibitedEdits: e.target.checked }))
                        }
                      />
                      <span>
                        Verified against current official portal instructions (no prohibited
                        retouching or filters)
                      </span>
                    </label>
                    {documentKind === "photograph" ? (
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selfChecks.notReplacingLiveCapture}
                          onChange={(e) =>
                            setSelfChecks((s) => ({
                              ...s,
                              notReplacingLiveCapture: e.target.checked,
                            }))
                          }
                        />
                        <span>
                          Confirmed this file is for a static file upload field and not a webcam live
                          capture step
                        </span>
                      </label>
                    ) : null}
                  </div>
                </div>

                <DownloadButton
                  blob={studioResult.result.blob}
                  filename={buildOutputFilename(
                    activeImage.file.name,
                    formatToExtension(studioResult.result.format),
                  )}
                  outputFormat={studioResult.result.format}
                />
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
