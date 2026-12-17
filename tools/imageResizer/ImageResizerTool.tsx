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
import { SelectedImageList } from "@/components/SelectedImageList";
import { useImageSelection } from "@/hooks/useImageSelection";
import { useKeyedState } from "@/hooks/useKeyedState";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import { track } from "@/lib/analytics";
import {
  clampKbToBytes,
  processAndVerifyApplicationAsset,
  type FailureCategory,
  type StudioChecklist,
} from "@/lib/applicationStudio";
import { MAX_IMAGE_DIMENSION, MIN_OUTPUT_DIMENSION } from "@/lib/constants";
import { getErrorCode, getUserErrorMessage } from "@/lib/errors";
import { buildOutputFilename, formatFileSize } from "@/lib/fileUtils";
import { formatLabel, formatToExtension, IMAGE_FORMATS, type ImageFormat } from "@/lib/formatUtils";
import type { EncodedOutputInspection } from "@/lib/imageInspection";
import type { RenderResult } from "@/lib/imageRender";
import { logError } from "@/lib/logger";
import {
  clampDimension,
  clampPpi,
  type DimensionUnit,
  linkedHeight,
  linkedWidth,
  pixelsToUnit,
  scaledByPercent,
  unitToPixels,
} from "@/lib/resizeUtils";

const SIZE_PRESETS: Array<
  | { id: string; label: string; percent: number }
  | { id: string; label: string; width: number; height: number }
> = [
  { id: "p50", label: "50%", percent: 50 },
  { id: "p25", label: "25%", percent: 25 },
  { id: "square", label: "1080 × 1080", width: 1080, height: 1080 },
  { id: "hd", label: "1920 × 1080", width: 1920, height: 1080 },
  { id: "story", label: "1080 × 1920", width: 1080, height: 1920 },
];

const PPI_PRESETS = [72, 96, 150, 300] as const;

type ResizerOutputState = {
  render: RenderResult;
  inspection: EncodedOutputInspection;
  checklist: StudioChecklist;
  requestedWidth: number;
  requestedHeight: number;
  requestedFormat: ImageFormat;
  requestedMinBytes: number;
  requestedMaxBytes: number;
  passed: boolean;
  failureCategory: FailureCategory;
  failureSummary?: string;
  note?: string;
};

export function ImageResizerTool() {
  const selection = useImageSelection({ toolId: "image-resizer" });
  const { activeImage, beginTask } = selection;
  const originalUrl = useObjectUrl(activeImage?.file ?? null);
  const imageKey = activeImage?.id ?? "none";

  const [width, setWidth] = useKeyedState(imageKey, activeImage?.width ?? 800);
  const [height, setHeight] = useKeyedState(imageKey, activeImage?.height ?? 600);
  const [unit, setUnit] = useKeyedState<DimensionUnit>(imageKey, "px");
  const [ppi, setPpi] = useKeyedState<number>(imageKey, 300);
  const [physWidthDraft, setPhysWidthDraft] = useKeyedState<string>(imageKey, "");
  const [physHeightDraft, setPhysHeightDraft] = useKeyedState<string>(imageKey, "");
  const [lockAspect, setLockAspect] = useKeyedState(imageKey, true);
  const [outputFormat, setOutputFormat] = useKeyedState<ImageFormat>(
    imageKey,
    activeImage?.format ?? "jpeg",
  );
  const [resizeMode, setResizeMode] = useKeyedState<"fit" | "crop" | "stretch">(imageKey, "fit");
  const [transparentPad, setTransparentPad] = useKeyedState<boolean>(imageKey, true);
  const [padColor, setPadColor] = useKeyedState<string>(imageKey, "#ffffff");

  const [showSizeLimits, setShowSizeLimits] = useState(false);
  const [minKbDraft, setMinKbDraft] = useKeyedState<string>(imageKey, "");
  const [maxKbDraft, setMaxKbDraft] = useKeyedState<string>(imageKey, "");
  const [exactDimensionsRequired, setExactDimensionsRequired] = useKeyedState<boolean>(
    imageKey,
    true,
  );
  const [allowUpscaleForMinBytes, setAllowUpscaleForMinBytes] = useKeyedState<boolean>(
    imageKey,
    false,
  );

  const [working, setWorking] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [output, setOutput] = useKeyedState<ResizerOutputState | null>(imageKey, null);
  const resultUrl = useObjectUrl(output?.render.blob ?? null);

  function syncPhysicalFromPixels(nextWidth: number, nextHeight: number, targetUnit: DimensionUnit, targetPpi: number) {
    if (targetUnit === "px") return;
    setPhysWidthDraft(String(pixelsToUnit(nextWidth, targetUnit, targetPpi)));
    setPhysHeightDraft(String(pixelsToUnit(nextHeight, targetUnit, targetPpi)));
  }

  function handleUnitChange(nextUnit: DimensionUnit) {
    setUnit(nextUnit);
    if (nextUnit !== "px") {
      syncPhysicalFromPixels(width, height, nextUnit, ppi);
    }
    setOutput(null);
  }

  function handlePpiChange(rawValue: number) {
    const nextPpi = clampPpi(rawValue);
    setPpi(nextPpi);
    if (unit !== "px") {
      const pw = Number(physWidthDraft);
      const ph = Number(physHeightDraft);
      if (Number.isFinite(pw) && pw > 0) setWidth(unitToPixels(pw, unit, nextPpi));
      if (Number.isFinite(ph) && ph > 0) setHeight(unitToPixels(ph, unit, nextPpi));
    }
    setOutput(null);
  }

  function handlePhysicalWidthChange(raw: string) {
    setPhysWidthDraft(raw);
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const nextW = unitToPixels(parsed, unit, ppi);
    setWidth(nextW);
    if (activeImage && lockAspect) {
      const nextH = clampDimension(linkedHeight(nextW, activeImage.width, activeImage.height));
      setHeight(nextH);
      setPhysHeightDraft(String(pixelsToUnit(nextH, unit, ppi)));
    }
    setOutput(null);
  }

  function handlePhysicalHeightChange(raw: string) {
    setPhysHeightDraft(raw);
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const nextH = unitToPixels(parsed, unit, ppi);
    setHeight(nextH);
    if (activeImage && lockAspect) {
      const nextW = clampDimension(linkedWidth(nextH, activeImage.width, activeImage.height));
      setWidth(nextW);
      setPhysWidthDraft(String(pixelsToUnit(nextW, unit, ppi)));
    }
    setOutput(null);
  }

  function handleWidth(next: number) {
    const value = clampDimension(next);
    setWidth(value);
    if (activeImage && lockAspect) {
      setHeight(clampDimension(linkedHeight(value, activeImage.width, activeImage.height)));
    }
    setOutput(null);
  }

  function handleHeight(next: number) {
    const value = clampDimension(next);
    setHeight(value);
    if (activeImage && lockAspect) {
      setWidth(clampDimension(linkedWidth(value, activeImage.width, activeImage.height)));
    }
    setOutput(null);
  }

  const parsedMinBytes = showSizeLimits ? clampKbToBytes(Number(minKbDraft), 0) : 0;
  const parsedMaxBytes = showSizeLimits ? clampKbToBytes(Number(maxKbDraft), 0) : 0;
  const effectiveResizeMode = lockAspect ? "stretch" : resizeMode;
  const effectiveBackground =
    outputFormat === "jpeg"
      ? padColor
      : !lockAspect && resizeMode === "fit" && !transparentPad
        ? padColor
        : "";

  async function run() {
    if (!activeImage || working) return;
    const controller = beginTask();
    setWorking(true);
    setAttempt(0);
    setOutput(null);
    selection.setErrors([]);
    track("conversion_started", { tool: "image-resizer", output_format: outputFormat });

    try {
      const processed = await processAndVerifyApplicationAsset(activeImage.file, {
        documentKind: "generic",
        outputFormat,
        targetWidth: width,
        targetHeight: height,
        resizeMode: effectiveResizeMode,
        background: effectiveBackground,
        minBytes: parsedMinBytes,
        maxBytes: parsedMaxBytes,
        fixedQuality: 90,
        exactDimensionsRequired: showSizeLimits ? exactDimensionsRequired : true,
        allowUpscaleForMinBytes:
          showSizeLimits && !exactDimensionsRequired ? allowUpscaleForMinBytes : false,
        cleanupSignaturePaper: false,
        signal: controller.signal,
        onProgress: setAttempt,
      });

      const inspection = processed.inspection!;
      const verifiedFormat = inspection.format ?? processed.result.format;
      const verifiedChecklist = processed.checklist;
      const passed =
        verifiedChecklist.formatMatches &&
        verifiedChecklist.dimensionsMatch &&
        verifiedChecklist.withinSizeRange;

      setOutput({
        render: processed.result,
        inspection,
        checklist: verifiedChecklist,
        requestedWidth: width,
        requestedHeight: height,
        requestedFormat: outputFormat,
        requestedMinBytes: parsedMinBytes,
        requestedMaxBytes: parsedMaxBytes,
        passed,
        failureCategory: processed.failureCategory,
        failureSummary: processed.failureSummary,
        note: processed.note,
      });
      track("conversion_completed", { tool: "image-resizer", output_format: verifiedFormat });
    } catch (error) {
      logError("resize", error);
      if (getErrorCode(error) !== "cancelled") {
        selection.setErrors([getUserErrorMessage(error)]);
        track("conversion_failed", { tool: "image-resizer", reason: getErrorCode(error) });
      }
    } finally {
      setWorking(false);
    }
  }

  return (
    <section
      aria-label="Image resizer"
      aria-busy={working}
      className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-[var(--shadow-soft)]"
    >
      <div className="space-y-6 p-5 sm:p-7">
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
                setOutput(null);
              }}
            />
            <div className="grid gap-4 lg:grid-cols-2">
              <ImagePreview src={originalUrl} alt="Original image" label="Original" />
              <ImagePreview src={resultUrl} alt="Resized image" label="Resized" />
            </div>
            <FileMeta
              filename={activeImage.file.name}
              format={activeImage.format}
              bytes={activeImage.file.size}
              width={activeImage.width}
              height={activeImage.height}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper/70 px-4 py-3">
              <fieldset disabled={working} className="flex flex-wrap items-center gap-2">
                <legend className="mr-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  Units
                </legend>
                {(["px", "cm", "mm", "in"] as const).map((u) => (
                  <label
                    key={u}
                    className={`cursor-pointer rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                      unit === u ? "bg-accent text-white" : "bg-surface text-ink hover:bg-line"
                    }`}
                  >
                    <input
                      type="radio"
                      name="resize-unit"
                      value={u}
                      checked={unit === u}
                      onChange={() => handleUnitChange(u)}
                      className="sr-only"
                    />
                    {u}
                  </label>
                ))}
              </fieldset>

              {unit !== "px" ? (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <label className="flex items-center gap-2 font-medium text-ink">
                    PPI
                    <input
                      type="number"
                      min={1}
                      max={1200}
                      value={ppi}
                      disabled={working}
                      onChange={(e) => handlePpiChange(Number(e.target.value))}
                      className="w-20 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-ink"
                    />
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {PPI_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        disabled={working}
                        onClick={() => handlePpiChange(preset)}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          ppi === preset ? "bg-ink text-surface" : "bg-surface text-muted hover:bg-line"
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {unit === "px" ? (
              <DimensionInputs
                width={width}
                height={height}
                lockAspect={lockAspect}
                disabled={working}
                onWidthChange={handleWidth}
                onHeightChange={handleHeight}
                onLockChange={(locked) => {
                  setLockAspect(locked);
                  if (locked) {
                    setHeight(
                      clampDimension(linkedHeight(width, activeImage.width, activeImage.height)),
                    );
                  }
                  setOutput(null);
                }}
              />
            ) : (
              <div className="space-y-2">
                <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr]">
                  <label className="block">
                    <span className="text-sm font-medium text-ink">Width ({unit})</span>
                    <input
                      type="number"
                      step={unit === "mm" ? "0.5" : "0.01"}
                      min={0.01}
                      value={physWidthDraft}
                      disabled={working}
                      onChange={(e) => handlePhysicalWidthChange(e.target.value)}
                      className="mt-1 min-h-11 w-full rounded-2xl border border-line bg-paper px-3 py-2 text-ink"
                    />
                  </label>
                  <label className="flex items-end gap-2 pb-2 text-sm text-muted">
                    <input
                      type="checkbox"
                      checked={lockAspect}
                      disabled={working}
                      onChange={(e) => {
                        const locked = e.target.checked;
                        setLockAspect(locked);
                        if (locked) {
                          const linkedH = clampDimension(
                            linkedHeight(width, activeImage.width, activeImage.height),
                          );
                          setHeight(linkedH);
                          setPhysHeightDraft(String(pixelsToUnit(linkedH, unit, ppi)));
                        }
                        setOutput(null);
                      }}
                    />
                    Lock ratio
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-ink">Height ({unit})</span>
                    <input
                      type="number"
                      step={unit === "mm" ? "0.5" : "0.01"}
                      min={0.01}
                      value={physHeightDraft}
                      disabled={working}
                      onChange={(e) => handlePhysicalHeightChange(e.target.value)}
                      className="mt-1 min-h-11 w-full rounded-2xl border border-line bg-paper px-3 py-2 text-ink"
                    />
                  </label>
                </div>
                <p className="rounded-xl bg-paper px-3 py-2 text-xs text-muted">
                  Calculated export grid:{" "}
                  <strong className="text-ink">
                    {width} × {height} px
                  </strong>{" "}
                  at {ppi} PPI (clamped to {MIN_OUTPUT_DIMENSION}–{MAX_IMAGE_DIMENSION} px). Browser
                  export calculates exact pixels only and strips EXIF/JFIF pHYs headers—no PPI
                  metadata tag is written into the downloaded file.
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {SIZE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="rounded-full bg-paper px-3 py-1.5 text-sm text-ink hover:bg-line"
                  disabled={working}
                  onClick={() => {
                    let nextW = width;
                    let nextH = height;
                    if ("percent" in preset) {
                      const next = scaledByPercent(
                        activeImage.width,
                        activeImage.height,
                        preset.percent,
                      );
                      nextW = next.width;
                      nextH = next.height;
                    } else {
                      setLockAspect(false);
                      nextW = clampDimension(preset.width);
                      nextH = clampDimension(preset.height);
                    }
                    setWidth(nextW);
                    setHeight(nextH);
                    syncPhysicalFromPixels(nextW, nextH, unit, ppi);
                    setOutput(null);
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {!lockAspect ? (
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <label className="block text-sm font-medium text-ink">
                  How to fit into {width} × {height} px
                  <select
                    className="mt-2 block w-full rounded-xl border border-line bg-paper p-3 text-ink"
                    value={resizeMode}
                    disabled={working}
                    onChange={(event) => {
                      setResizeMode(event.target.value as typeof resizeMode);
                      setOutput(null);
                    }}
                  >
                    <option value="fit">Fit &amp; Pad — keep whole image inside frame</option>
                    <option value="crop">Crop — fill frame completely, trim edges from center</option>
                    <option value="stretch">Stretch — ignore original ratio to fill frame</option>
                  </select>
                </label>
                {resizeMode === "fit" ? (
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
                    {outputFormat !== "jpeg" ? (
                      <label className="flex items-center gap-2 text-ink">
                        <input
                          type="checkbox"
                          checked={transparentPad}
                          disabled={working}
                          onChange={(e) => {
                            setTransparentPad(e.target.checked);
                            setOutput(null);
                          }}
                        />
                        Transparent padding
                      </label>
                    ) : null}
                    {outputFormat === "jpeg" || !transparentPad ? (
                      <label className="flex items-center gap-2 text-ink">
                        Padding color
                        <input
                          type="color"
                          value={padColor}
                          disabled={working}
                          onChange={(e) => {
                            setPadColor(e.target.value);
                            setOutput(null);
                          }}
                          className="h-9 w-12 rounded border border-line"
                        />
                      </label>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}

            <FormatSelector
              formats={[...IMAGE_FORMATS]}
              value={outputFormat}
              onChange={(format) => {
                setOutputFormat(format);
                setOutput(null);
              }}
              disabled={working}
              legend="Output format"
            />
            {outputFormat === "jpeg" && activeImage.format !== "jpeg" ? (
              <p className="text-sm text-muted">
                JPG does not support transparency; any transparent pixels or padding are filled
                with solid color ({padColor}).
              </p>
            ) : null}

            <div className="rounded-2xl border border-line bg-paper/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    Exact file-size limits (optional)
                  </h2>
                  <p className="text-xs text-muted">
                    Leave off for standard fast resizing at 90% quality, or enable min/max KB bounds
                    for strict forms.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={working}
                  aria-expanded={showSizeLimits}
                  onClick={() => {
                    setShowSizeLimits((prev) => !prev);
                    setOutput(null);
                  }}
                  className="rounded-full bg-surface px-3.5 py-1.5 text-sm font-medium text-ink shadow-xs hover:bg-line"
                >
                  {showSizeLimits ? "Hide KB limits" : "Set file-size limits"}
                </button>
              </div>

              {showSizeLimits ? (
                <div className="mt-4 space-y-4 border-t border-line pt-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm">
                      <span className="font-medium text-ink">Minimum size (KB, optional)</span>
                      <input
                        type="number"
                        min={0}
                        max={20000}
                        step="1"
                        placeholder="e.g. 20"
                        value={minKbDraft}
                        disabled={working}
                        onChange={(e) => {
                          setMinKbDraft(e.target.value);
                          setOutput(null);
                        }}
                        className="mt-1 min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2 text-ink"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-medium text-ink">Maximum size (KB, optional)</span>
                      <input
                        type="number"
                        min={0}
                        max={20000}
                        step="1"
                        placeholder="e.g. 100"
                        value={maxKbDraft}
                        disabled={working}
                        onChange={(e) => {
                          setMaxKbDraft(e.target.value);
                          setOutput(null);
                        }}
                        className="mt-1 min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2 text-ink"
                      />
                    </label>
                  </div>

                  <div className="space-y-2 text-sm text-ink">
                    <label className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={exactDimensionsRequired}
                        disabled={working}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setExactDimensionsRequired(checked);
                          if (checked) setAllowUpscaleForMinBytes(false);
                          setOutput(null);
                        }}
                        className="mt-1"
                      />
                      <span>
                        Exact pixel dimensions are mandatory (never upscale or silently change
                        width/height)
                      </span>
                    </label>

                    {!exactDimensionsRequired && parsedMinBytes > 0 ? (
                      <label className="flex items-start gap-2 pl-5 text-muted">
                        <input
                          type="checkbox"
                          checked={allowUpscaleForMinBytes}
                          disabled={working}
                          onChange={(e) => {
                            setAllowUpscaleForMinBytes(e.target.checked);
                            setOutput(null);
                          }}
                          className="mt-1"
                        />
                        <span>
                          Allow proportional upscaling if maximum quality still stays below{" "}
                          {formatFileSize(parsedMinBytes)}
                        </span>
                      </label>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <ConversionProgress active={working} />
            {working && attempt > 1 ? (
              <p role="status" className="text-sm text-muted">
                Checking encoder size pass {attempt}...{" "}
                <button type="button" className="underline" onClick={selection.cancelTask}>
                  Cancel
                </button>
              </p>
            ) : null}

            {output ? (
              <div
                data-testid="resizer-validation"
                className={`rounded-2xl border p-5 ${
                  output.passed
                    ? "border-success/30 bg-success/[0.07]"
                    : "border-amber-600/40 bg-amber-500/10"
                }`}
              >
                <p
                  className={`text-sm font-semibold ${
                    output.passed ? "text-success" : "text-amber-800 dark:text-amber-300"
                  }`}
                >
                  {output.passed
                    ? "PASS — Independently verified output meets all requested requirements."
                    : "FAIL — Output did not satisfy every requested requirement."}
                </p>
                {output.failureSummary ? (
                  <p className="mt-2 text-sm font-medium text-ink">
                    <span className="uppercase tracking-wide text-xs text-muted">
                      {output.failureCategory === "mathematically_impossible"
                        ? "Mathematically impossible constraint: "
                        : "Browser encoder / search limit: "}
                    </span>
                    {output.failureSummary}
                  </p>
                ) : null}
                {output.note ? (
                  <p className="mt-2 text-sm leading-6 text-ink">{output.note}</p>
                ) : null}
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                      Dimensions (Requested vs. Actual)
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {output.requestedWidth} × {output.requestedHeight} px →{" "}
                      {output.inspection.width} × {output.inspection.height} px
                      {output.checklist.upscaled ? " (upscaled with consent)" : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                      Format (Requested vs. Actual)
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {formatLabel(output.requestedFormat)} →{" "}
                      {output.inspection.format ? formatLabel(output.inspection.format) : "Unknown"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                      File size range vs. Actual bytes
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {output.requestedMinBytes > 0 || output.requestedMaxBytes > 0
                        ? `${output.requestedMinBytes > 0 ? `${formatFileSize(output.requestedMinBytes)} min` : "No min"} – ${output.requestedMaxBytes > 0 ? `${formatFileSize(output.requestedMaxBytes)} max` : "No max"}`
                        : "No byte cap"}{" "}
                      → {output.inspection.byteLength.toLocaleString("en-US")} bytes (
                      {formatFileSize(output.inspection.byteLength)})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                      Transparency status
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {output.inspection.format === "jpeg"
                        ? "Removed (JPG has no alpha channel)"
                        : output.inspection.hasTransparency
                          ? "Preserved (alpha channel detected)"
                          : "Opaque (no semi-transparent pixels)"}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : null}

            <div className="tool-actions">
              {output ? (
                <DownloadButton
                  blob={output.render.blob}
                  filename={buildOutputFilename(
                    activeImage.file.name,
                    formatToExtension(output.render.format),
                  )}
                  outputFormat={output.render.format}
                />
              ) : null}
              <button
                type="button"
                className={output ? "btn-secondary" : "btn-primary"}
                onClick={run}
                disabled={working}
              >
                {working ? "Resizing..." : "Resize Image"}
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
