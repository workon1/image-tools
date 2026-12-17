"use client";

import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { ErrorBanner } from "@/components/ErrorBanner";
import { MAX_IMAGE_DIMENSION, MIN_OUTPUT_DIMENSION } from "@/lib/constants";
import { formatFileSize } from "@/lib/fileUtils";
import { inspectImageFile } from "@/lib/imageInspection";
import { validateImageFile } from "@/lib/imageValidation";
import {
  calculateMegapixels,
  calculateRawRgbaBytes,
  clampDimension,
  clampPpi,
  type DimensionUnit,
  linkedHeight,
  linkedWidth,
  pixelsToUnit,
  simplifyAspectRatio,
  unitToPixels,
} from "@/lib/resizeUtils";

type CalculatorMode = "px-to-print" | "print-to-px";

const PRESETS: Array<{ label: string; width: number; height: number; unit: DimensionUnit; ppi: number }> = [
  { label: "2 × 2 in @ 300 PPI", width: 2, height: 2, unit: "in", ppi: 300 },
  { label: "35 × 45 mm @ 300 PPI", width: 35, height: 45, unit: "mm", ppi: 300 },
  { label: "4 × 6 in @ 300 PPI", width: 4, height: 6, unit: "in", ppi: 300 },
  { label: "A4 Print @ 300 PPI", width: 210, height: 297, unit: "mm", ppi: 300 },
  { label: "1920 × 1080 HD", width: 1920, height: 1080, unit: "px", ppi: 96 },
];

export function DimensionsCalculatorTool() {
  const [mode, setMode] = useState<CalculatorMode>("px-to-print");
  const [widthPx, setWidthPx] = useState(1200);
  const [heightPx, setHeightPx] = useState(800);
  const [physUnit, setPhysUnit] = useState<"cm" | "mm" | "in">("cm");
  const [physWidth, setPhysWidth] = useState("3.5");
  const [physHeight, setPhysHeight] = useState("4.5");
  const [ppi, setPpi] = useState(300);
  const [lockRatio, setLockRatio] = useState(false);
  const [baseRatio, setBaseRatio] = useState({ w: 1200, h: 800 });
  const [fileError, setFileError] = useState<string | null>(null);
  const [loadedName, setLoadedName] = useState<string | null>(null);

  const computedWidthPx =
    mode === "px-to-print"
      ? widthPx
      : unitToPixels(Number(physWidth) || MIN_OUTPUT_DIMENSION, physUnit, ppi);
  const computedHeightPx =
    mode === "px-to-print"
      ? heightPx
      : unitToPixels(Number(physHeight) || MIN_OUTPUT_DIMENSION, physUnit, ppi);

  const ratio = simplifyAspectRatio(computedWidthPx, computedHeightPx);
  const mp = calculateMegapixels(computedWidthPx, computedHeightPx);
  const rawBytes = calculateRawRgbaBytes(computedWidthPx, computedHeightPx);

  function applyPixelInput(nextW: number, nextH: number) {
    const w = clampDimension(nextW);
    const h = clampDimension(nextH);
    setWidthPx(w);
    setHeightPx(h);
    setBaseRatio({ w, h });
  }

  function handlePxWidthChange(val: number) {
    const w = clampDimension(val);
    setWidthPx(w);
    if (lockRatio) {
      setHeightPx(clampDimension(linkedHeight(w, baseRatio.w, baseRatio.h)));
    } else {
      setBaseRatio((prev) => ({ w, h: prev.h }));
    }
  }

  function handlePxHeightChange(val: number) {
    const h = clampDimension(val);
    setHeightPx(h);
    if (lockRatio) {
      setWidthPx(clampDimension(linkedWidth(h, baseRatio.w, baseRatio.h)));
    } else {
      setBaseRatio((prev) => ({ w: prev.w, h }));
    }
  }

  async function handleFileInspect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setFileError(null);
    try {
      const validated = await validateImageFile(file);
      const dims = await inspectImageFile(validated.file);
      setMode("px-to-print");
      applyPixelInput(dims.width, dims.height);
      setLoadedName(`${dims.width} × ${dims.height} px`);
    } catch {
      setFileError("Could not read pixel dimensions from that file. Please choose a valid JPG, PNG, or WebP.");
    }
  }

  return (
    <section
      aria-label="Image dimensions and print calculator"
      className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-[var(--shadow-soft)]"
    >
      <div className="space-y-6 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Calculation direction">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "px-to-print"}
              onClick={() => setMode("px-to-print")}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                mode === "px-to-print" ? "bg-accent text-white" : "bg-paper text-ink hover:bg-line"
              }`}
            >
              Pixels → Print Size
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "print-to-px"}
              onClick={() => setMode("print-to-px")}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                mode === "print-to-px" ? "bg-accent text-white" : "bg-paper text-ink hover:bg-line"
              }`}
            >
              cm / mm / in → Pixels
            </button>
          </div>

          <label className="inline-flex cursor-pointer items-center rounded-full bg-paper px-3.5 py-2 text-xs font-medium text-ink hover:bg-line">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={handleFileInspect}
              className="sr-only"
            />
            Read pixels from local image
          </label>
        </div>

        {fileError ? <ErrorBanner messages={[fileError]} /> : null}
        {loadedName ? (
          <p className="text-xs text-muted">Loaded exact file grid: {loadedName}</p>
        ) : null}

        {mode === "px-to-print" ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-sm">
              <span className="font-medium text-ink">Width (px)</span>
              <input
                type="number"
                min={MIN_OUTPUT_DIMENSION}
                max={MAX_IMAGE_DIMENSION}
                value={widthPx}
                onChange={(e) => handlePxWidthChange(Number(e.target.value))}
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-ink"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">Height (px)</span>
              <input
                type="number"
                min={MIN_OUTPUT_DIMENSION}
                max={MAX_IMAGE_DIMENSION}
                value={heightPx}
                onChange={(e) => handlePxHeightChange(Number(e.target.value))}
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-ink"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">Print / Screen PPI</span>
              <input
                type="number"
                min={1}
                max={1200}
                value={ppi}
                onChange={(e) => setPpi(clampPpi(Number(e.target.value)))}
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-ink"
              />
            </label>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-4">
            <label className="block text-sm">
              <span className="font-medium text-ink">Unit</span>
              <select
                value={physUnit}
                onChange={(e) => setPhysUnit(e.target.value as "cm" | "mm" | "in")}
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-ink"
              >
                <option value="cm">Centimetres (cm)</option>
                <option value="mm">Millimetres (mm)</option>
                <option value="in">Inches (in)</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">Width ({physUnit})</span>
              <input
                type="number"
                min={0.01}
                step={physUnit === "mm" ? "0.5" : "0.01"}
                value={physWidth}
                onChange={(e) => setPhysWidth(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-ink"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">Height ({physUnit})</span>
              <input
                type="number"
                min={0.01}
                step={physUnit === "mm" ? "0.5" : "0.01"}
                value={physHeight}
                onChange={(e) => setPhysHeight(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-ink"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">Target PPI</span>
              <input
                type="number"
                min={1}
                max={1200}
                value={ppi}
                onChange={(e) => setPpi(clampPpi(Number(e.target.value)))}
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-ink"
              />
            </label>
          </div>
        )}

        {mode === "px-to-print" ? (
          <label className="inline-flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={lockRatio}
              onChange={(e) => {
                setLockRatio(e.target.checked);
                setBaseRatio({ w: widthPx, h: heightPx });
              }}
            />
            Lock {simplifyAspectRatio(baseRatio.w, baseRatio.h).label} ratio while editing pixels
          </label>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setPpi(preset.ppi);
                if (preset.unit === "px") {
                  setMode("px-to-print");
                  applyPixelInput(preset.width, preset.height);
                } else {
                  setMode("print-to-px");
                  setPhysUnit(preset.unit);
                  setPhysWidth(String(preset.width));
                  setPhysHeight(String(preset.height));
                }
              }}
              className="rounded-full bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:bg-line"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <dl
          data-testid="calculator-results"
          className="grid gap-3 rounded-2xl border border-line bg-paper/70 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3"
        >
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Pixel Dimensions
            </dt>
            <dd className="mt-1 font-semibold text-ink">
              {computedWidthPx} × {computedHeightPx} px
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Print Size at {ppi} PPI
            </dt>
            <dd className="mt-1 font-semibold text-ink">
              {pixelsToUnit(computedWidthPx, "in", ppi)} × {pixelsToUnit(computedHeightPx, "in", ppi)} in
              {" · "}
              {pixelsToUnit(computedWidthPx, "cm", ppi)} × {pixelsToUnit(computedHeightPx, "cm", ppi)} cm
              {" · "}
              {pixelsToUnit(computedWidthPx, "mm", ppi)} × {pixelsToUnit(computedHeightPx, "mm", ppi)} mm
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Aspect Ratio
            </dt>
            <dd className="mt-1 font-semibold text-ink">
              {ratio.label} ({ratio.decimal})
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Total Megapixels
            </dt>
            <dd className="mt-1 font-semibold text-ink">{mp} MP</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Uncompressed RGBA Buffer
            </dt>
            <dd className="mt-1 font-semibold text-ink">{formatFileSize(rawBytes)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Metadata / Header Note
            </dt>
            <dd className="mt-1 text-xs text-muted">
              Calculation only — standard browser Canvas export writes pixels and strips EXIF/pHYs PPI
              tags.
            </dd>
          </div>
        </dl>

        <div className="tool-actions">
          <Link href="/image-resizer" className="btn-primary">
            Resize to {computedWidthPx} × {computedHeightPx} px in Image Resizer
          </Link>
          <Link href="/guides/passport-photo-size-requirements" className="btn-secondary">
            Check official portal minimums
          </Link>
        </div>
      </div>
    </section>
  );
}
