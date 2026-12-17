import { MIN_OUTPUT_DIMENSION, MAX_IMAGE_DIMENSION } from "@/lib/constants";

export function linkedHeight(width: number, originalWidth: number, originalHeight: number): number {
  if (originalWidth <= 0) return width;
  return Math.max(MIN_OUTPUT_DIMENSION, Math.round((width * originalHeight) / originalWidth));
}

export function linkedWidth(height: number, originalWidth: number, originalHeight: number): number {
  if (originalHeight <= 0) return height;
  return Math.max(MIN_OUTPUT_DIMENSION, Math.round((height * originalWidth) / originalHeight));
}

export function clampDimension(value: number): number {
  if (!Number.isFinite(value)) return MIN_OUTPUT_DIMENSION;
  return Math.min(MAX_IMAGE_DIMENSION, Math.max(MIN_OUTPUT_DIMENSION, Math.round(value)));
}

export type DimensionUnit = "px" | "cm" | "mm" | "in";

export function clampPpi(value: number): number {
  if (!Number.isFinite(value)) return 300;
  return Math.min(1200, Math.max(1, Math.round(value)));
}

export function unitToPixels(value: number, unit: DimensionUnit, ppi: number): number {
  if (!Number.isFinite(value) || value <= 0) return MIN_OUTPUT_DIMENSION;
  const safePpi = clampPpi(ppi);
  if (unit === "px") return clampDimension(value);
  if (unit === "in") return clampDimension(value * safePpi);
  if (unit === "cm") return clampDimension((value / 2.54) * safePpi);
  return clampDimension((value / 25.4) * safePpi);
}

export function pixelsToUnit(pixels: number, unit: DimensionUnit, ppi: number): number {
  const safePpi = clampPpi(ppi);
  if (unit === "px") return Math.round(pixels);
  if (unit === "in") return Number((pixels / safePpi).toFixed(2));
  if (unit === "cm") return Number(((pixels / safePpi) * 2.54).toFixed(2));
  return Number(((pixels / safePpi) * 25.4).toFixed(1));
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function simplifyAspectRatio(width: number, height: number): { label: string; decimal: string } {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const divisor = gcd(w, h);
  return {
    label: `${w / divisor}:${h / divisor}`,
    decimal: `${(w / h).toFixed(3)}:1`,
  };
}

export function calculateMegapixels(width: number, height: number): number {
  return Number(((Math.max(0, width) * Math.max(0, height)) / 1_000_000).toFixed(2));
}

export function calculateRawRgbaBytes(width: number, height: number): number {
  return Math.max(0, Math.round(width)) * Math.max(0, Math.round(height)) * 4;
}

export function scaledByPercent(
  width: number,
  height: number,
  percent: number,
): { width: number; height: number } {
  const factor = Math.max(1, percent) / 100;
  return {
    width: clampDimension(width * factor),
    height: clampDimension(height * factor),
  };
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(blob);
  });
}
