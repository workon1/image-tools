import { MIN_QUALITY, MAX_QUALITY } from "@/lib/constants";
import { AppError } from "@/lib/errors";
import type { ImageFormat } from "@/lib/formatUtils";
import type { ApplicationDocumentKind } from "@/lib/applicationPresets";
import { decodeImage } from "@/lib/imageInspection";
import { renderDecodedImage, type RenderResult } from "@/lib/imageRender";

export type StudioOptions = {
  documentKind: ApplicationDocumentKind;
  outputFormat: ImageFormat;
  targetWidth: number;
  targetHeight: number;
  resizeMode: "crop" | "fit" | "stretch";
  minBytes: number;
  maxBytes: number;
  cleanupSignaturePaper: boolean;
  signal?: AbortSignal;
  onProgress?: (attempt: number) => void;
};

export type StudioChecklist = {
  formatMatches: boolean;
  dimensionsMatch: boolean;
  withinSizeRange: boolean;
  belowMinBytes: boolean;
  aboveMaxBytes: boolean;
  metadataStripped: boolean;
};

export type StudioProcessResult = {
  result: RenderResult;
  checklist: StudioChecklist;
  note?: string;
};

export function clampKbToBytes(kb: number, fallbackBytes = 0): number {
  if (!Number.isFinite(kb) || kb <= 0) return fallbackBytes;
  return Math.round(Math.min(20_000, kb) * 1000);
}

/**
 * Stroke-preserving soft paper cleanup for scanned signatures.
 * Estimates bright paper luminance at the 90th percentile so dark pen ink is
 * unaffected while dull gray/cream paper background lifts smoothly toward white.
 */
export function cleanSignaturePixels(data: Uint8ClampedArray): void {
  const pixelCount = Math.floor(data.length / 4);
  if (pixelCount === 0) return;

  const histogram = new Uint32Array(256);
  for (let i = 0; i < data.length; i += 4) {
    const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    histogram[lum] += 1;
  }

  let seen = 0;
  const p90Index = Math.floor(pixelCount * 0.9);
  let paperLum = 235;
  for (let l = 0; l < 256; l += 1) {
    seen += histogram[l];
    if (seen >= p90Index) {
      paperLum = l;
      break;
    }
  }

  // Only lighten if paper is reasonably bright; skip dark/inverted scans to avoid harming strokes.
  const whitePoint = Math.max(170, Math.min(252, paperLum - 6));
  const softStart = Math.round(whitePoint * 0.72);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (lum >= whitePoint) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    } else if (lum > softStart) {
      const t = (lum - softStart) / (whitePoint - softStart);
      data[i] = Math.min(255, Math.round(r + (255 - r) * t * 0.85));
      data[i + 1] = Math.min(255, Math.round(g + (255 - g) * t * 0.85));
      data[i + 2] = Math.min(255, Math.round(b + (255 - b) * t * 0.85));
    }
  }
}

function applySignaturePaperCleanup(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const imageData = context.getImageData(0, 0, width, height);
  cleanSignaturePixels(imageData.data);
  context.putImageData(imageData, 0, 0);
}

export function evaluateSizeChecklist(
  result: Pick<RenderResult, "format" | "width" | "height" | "byteLength" | "unchanged">,
  options: Pick<StudioOptions, "outputFormat" | "targetWidth" | "targetHeight" | "minBytes" | "maxBytes">,
): StudioChecklist {
  const belowMinBytes = options.minBytes > 0 && result.byteLength < options.minBytes;
  const aboveMaxBytes = options.maxBytes > 0 && result.byteLength > options.maxBytes;

  return {
    formatMatches: result.format === options.outputFormat,
    dimensionsMatch:
      result.width === options.targetWidth && result.height === options.targetHeight,
    withinSizeRange: !belowMinBytes && !aboveMaxBytes,
    belowMinBytes,
    aboveMaxBytes,
    metadataStripped: !result.unchanged,
  };
}

/**
 * Encodes at exact fixed dimensions (never silently downscales required form pixels)
 * and evaluates whether the browser encoder satisfies [minBytes, maxBytes].
 */
export async function processApplicationAsset(
  file: File,
  options: StudioOptions,
): Promise<StudioProcessResult> {
  if (options.signal?.aborted) throw new AppError("cancelled");
  if (options.maxBytes > 0 && options.minBytes > options.maxBytes) {
    throw new AppError("conversion_failed", "Minimum file size cannot exceed maximum file size.");
  }

  const shouldCleanSignature =
    options.documentKind === "signature" && options.cleanupSignaturePaper;
  const afterDraw = shouldCleanSignature ? applySignaturePaperCleanup : undefined;

  const decoded = await decodeImage(file, options.signal);
  let attempts = 0;

  try {
    let bestInRange: RenderResult | null = null;
    let smallestResult: RenderResult | null = null;
    let highestQualityResult: RenderResult | null = null;

    if (options.outputFormat === "png") {
      options.onProgress?.(++attempts);
      const pngResult = await renderDecodedImage(decoded, {
        outputFormat: "png",
        targetWidth: options.targetWidth,
        targetHeight: options.targetHeight,
        resizeMode: options.resizeMode,
        background: "#ffffff",
        signal: options.signal,
        afterDraw,
      });
      const checklist = evaluateSizeChecklist(pngResult, options);
      const note = !checklist.withinSizeRange
        ? "PNG is lossless, so quality sliders cannot shrink bytes. Switch output format to JPG for strict KB limits."
        : undefined;
      return { result: pngResult, checklist, note };
    }

    let low = MIN_QUALITY;
    let high = MAX_QUALITY;

    while (low <= high) {
      if (options.signal?.aborted) throw new AppError("cancelled");
      options.onProgress?.(++attempts);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));

      const quality = Math.floor((low + high) / 2);
      const candidate = await renderDecodedImage(decoded, {
        outputFormat: options.outputFormat,
        quality,
        targetWidth: options.targetWidth,
        targetHeight: options.targetHeight,
        resizeMode: options.resizeMode,
        background: "#ffffff",
        signal: options.signal,
        afterDraw,
      });

      if (!smallestResult || candidate.byteLength < smallestResult.byteLength) {
        smallestResult = candidate;
      }
      if (!highestQualityResult || (candidate.quality ?? 0) > (highestQualityResult.quality ?? 0)) {
        highestQualityResult = candidate;
      }

      const capOk = options.maxBytes <= 0 || candidate.byteLength <= options.maxBytes;
      if (capOk) {
        if (!bestInRange || candidate.byteLength > bestInRange.byteLength) {
          bestInRange = candidate;
        }
        low = quality + 1;
      } else {
        high = quality - 1;
      }
    }

    const chosen = bestInRange ?? smallestResult!;
    const checklist = evaluateSizeChecklist(chosen, options);
    let note: string | undefined;

    if (checklist.aboveMaxBytes) {
      note =
        `Even at minimum quality (${MIN_QUALITY}), ${options.targetWidth} × ${options.targetHeight} ` +
        `encoded to ${chosen.byteLength.toLocaleString()} bytes on this browser. Reduce pixel dimensions ` +
        `if permitted, remove noisy backgrounds, or try a Chromium-based browser for tighter JPEG compression.`;
    } else if (checklist.belowMinBytes) {
      note =
        `At maximum quality (${MAX_QUALITY}), this image encoded to ${chosen.byteLength.toLocaleString()} bytes, ` +
        `below your minimum target. Avoid artificial byte padding; scan at higher detail or use larger pixel dimensions within portal bounds.`;
    }

    return { result: chosen, checklist, note };
  } finally {
    decoded.close();
  }
}
