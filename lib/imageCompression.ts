import { MIN_OUTPUT_DIMENSION, MIN_QUALITY, MAX_QUALITY } from "@/lib/constants";
import { AppError } from "@/lib/errors";
import { formatFileSize } from "@/lib/fileUtils";
import { formatToMimeType, type ImageFormat } from "@/lib/formatUtils";
import { renderDecodedImage, type RenderResult } from "@/lib/imageRender";

import { decodeImage } from "@/lib/imageInspection";

export function scaledDimensions(
  width: number,
  height: number,
  scale: number,
): { width: number; height: number } {
  return {
    width: Math.min(width, Math.max(MIN_OUTPUT_DIMENSION, Math.round(width * scale))),
    height: Math.min(height, Math.max(MIN_OUTPUT_DIMENSION, Math.round(height * scale))),
  };
}

export function clampTargetPercent(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.min(100, Math.max(10, Math.round(value)));
}

export function targetBytesFromPercent(originalBytes: number, percent: number): number {
  const pct = clampTargetPercent(percent);
  return Math.max(1, Math.round((Math.max(0, originalBytes) * pct) / 100));
}

export function outputSizePercent(originalBytes: number, outputBytes: number): number {
  if (originalBytes <= 0) return 0;
  return Math.round((outputBytes / originalBytes) * 100);
}

function asResult(blob: Blob, format: ImageFormat, width: number, height: number): RenderResult {
  return {
    blob,
    mimeType: blob.type || formatToMimeType(format),
    format,
    width,
    height,
    byteLength: blob.size,
    unchanged: true,
  };
}

export async function compressToMaxBytes(
  file: File,
  options: {
    maxBytes: number;
    outputFormat: ImageFormat;
    width: number;
    height: number;
    background?: string;
    sourceFormat?: ImageFormat;
    signal?: AbortSignal;
    onProgress?: (attempt: number) => void;
  },
): Promise<RenderResult> {
  const { maxBytes, outputFormat, signal, sourceFormat, background } = options;

  if (!Number.isFinite(maxBytes) || maxBytes < 1) {
    throw new AppError("conversion_failed", "Choose a positive file-size target.");
  }
  if (signal?.aborted) throw new AppError("cancelled");
  if (sourceFormat === outputFormat && file.size <= maxBytes && file.size > 0) {
    return asResult(file, outputFormat, options.width, options.height);
  }

  let width = options.width;
  let height = options.height;
  let bestUnder: RenderResult | null = null;

  const decoded = await decodeImage(file, signal);
  const started = performance.now();
  let attempts = 0;
  try {
    for (let pass = 0; pass < 10; pass += 1) {
      let low = MIN_QUALITY;
      let high = MAX_QUALITY;

      while (low <= high) {
        if (signal?.aborted) throw new AppError("cancelled");
        if (performance.now() - started > 20_000) {
          throw new AppError(
            "conversion_failed",
            "This image took too long to compress. Resize it first or choose a larger target.",
          );
        }
        options.onProgress?.(++attempts);
        // Yield between native encodes so cancellation and progress can repaint.
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        const quality = Math.floor((low + high) / 2);
        const result = await renderDecodedImage(decoded, {
          outputFormat,
          quality,
          background,
          targetWidth: width,
          targetHeight: height,
          signal,
        });

        if (outputFormat === "png") {
          if (result.byteLength <= maxBytes) bestUnder = result;
          break;
        }
        if (result.byteLength <= maxBytes) {
          if (!bestUnder || result.byteLength > bestUnder.byteLength) {
            bestUnder = result;
          }
          low = quality + 1;
        } else {
          high = quality - 1;
        }
      }

      if (bestUnder) return bestUnder;

      if (width <= MIN_OUTPUT_DIMENSION && height <= MIN_OUTPUT_DIMENSION) {
        break;
      }

      const next = scaledDimensions(width, height, 0.82);
      if (next.width === width && next.height === height) break;
      width = next.width;
      height = next.height;
    }
  } finally {
    decoded.close();
  }

  throw new AppError(
    "conversion_failed",
    `We couldn’t get this image under ${formatFileSize(maxBytes)}. Try a simpler or smaller original.`,
  );
}
