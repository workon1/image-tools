import {
  DEFAULT_QUALITY,
  MAX_IMAGE_DIMENSION,
  MAX_IMAGE_PIXELS,
  MAX_QUALITY,
  MIN_QUALITY,
} from "@/lib/constants";
import { AppError } from "@/lib/errors";
import type { ImageFormat } from "@/lib/formatUtils";
import type { ApplicationDocumentKind } from "@/lib/applicationPresets";
import {
  decodeImage,
  inspectEncodedBlob,
  type DecodedImage,
  type EncodedOutputInspection,
} from "@/lib/imageInspection";
import { renderDecodedImage, type RenderResult } from "@/lib/imageRender";

export type FailureCategory = "none" | "mathematically_impossible" | "encoder_or_search_limit";

export type StudioOptions = {
  documentKind?: ApplicationDocumentKind | "generic";
  outputFormat: ImageFormat;
  targetWidth: number;
  targetHeight: number;
  resizeMode: "crop" | "fit" | "stretch";
  background?: string;
  minBytes: number;
  maxBytes: number;
  fixedQuality?: number;
  exactDimensionsRequired?: boolean;
  allowUpscaleForMinBytes?: boolean;
  cleanupSignaturePaper?: boolean;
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
  upscaled: boolean;
};

export type StudioProcessResult = {
  result: RenderResult;
  checklist: StudioChecklist;
  inspection?: EncodedOutputInspection;
  failureCategory: FailureCategory;
  failureSummary?: string;
  note?: string;
};

export function classifyTargetFailure(
  checklist: StudioChecklist,
  options: Pick<
    StudioOptions,
    "outputFormat" | "targetWidth" | "targetHeight" | "minBytes" | "maxBytes" | "exactDimensionsRequired" | "allowUpscaleForMinBytes"
  >,
  actualBytes: number,
): { failureCategory: FailureCategory; failureSummary?: string } {
  // Check provable arithmetic / container contradictions regardless of output bytes.
  if (options.minBytes > 0 && options.maxBytes > 0 && options.minBytes > options.maxBytes) {
    return {
      failureCategory: "mathematically_impossible",
      failureSummary: `Contradictory file-size bounds: minimum (${options.minBytes.toLocaleString()} B) exceeds maximum (${options.maxBytes.toLocaleString()} B).`,
    };
  }
  if (
    options.targetWidth <= 0 ||
    options.targetHeight <= 0 ||
    options.targetWidth > MAX_IMAGE_DIMENSION ||
    options.targetHeight > MAX_IMAGE_DIMENSION ||
    options.targetWidth * options.targetHeight > MAX_IMAGE_PIXELS
  ) {
    return {
      failureCategory: "mathematically_impossible",
      failureSummary: `Requested dimensions (${options.targetWidth} × ${options.targetHeight} px) exceed valid container limits (max ${MAX_IMAGE_DIMENSION} px per side / ${MAX_IMAGE_PIXELS.toLocaleString()} pixels).`,
    };
  }
  // Minimum valid JPEG/PNG/WebP header + signature overhead is >= 60 bytes; 138 B monochrome 800x600 PNG IS valid.
  if (options.maxBytes > 0 && options.maxBytes < 60) {
    return {
      failureCategory: "mathematically_impossible",
      failureSummary: `Mathematically impossible container ceiling: ${options.maxBytes} bytes cannot hold valid ${options.outputFormat.toUpperCase()} file signature and frame headers.`,
    };
  }

  if (!checklist.formatMatches || !checklist.dimensionsMatch) {
    return {
      failureCategory: "encoder_or_search_limit",
      failureSummary: "Output format or dimensions differed from the requested specification.",
    };
  }
  if (checklist.withinSizeRange) {
    return { failureCategory: "none" };
  }
  if (options.outputFormat === "png") {
    return {
      failureCategory: "encoder_or_search_limit",
      failureSummary: `Browser Canvas PNG encoder limitation: browser Canvas writes 32-bit RGBA PNG without quality control or indexed/grayscale bit-depth reduction, producing ${actualBytes.toLocaleString()} B at ${options.targetWidth} × ${options.targetHeight} px. External indexed/monochrome PNG encoders can compress much smaller, or switch to JPG/WebP.`,
    };
  }
  if (
    checklist.belowMinBytes &&
    options.exactDimensionsRequired === false &&
    options.allowUpscaleForMinBytes
  ) {
    return {
      failureCategory: "encoder_or_search_limit",
      failureSummary: `Encoder and search-limit boundary: scaling within ${MAX_IMAGE_DIMENSION} px / 25 MP limits did not find a candidate inside [${options.minBytes.toLocaleString()} B, ${options.maxBytes > 0 ? options.maxBytes.toLocaleString() : "∞"} B].`,
    };
  }
  if (checklist.aboveMaxBytes) {
    return {
      failureCategory: "encoder_or_search_limit",
      failureSummary: `Browser encoder minimum-quality floor: at minimum quality (${MIN_QUALITY}%), this browser encoded ${options.targetWidth} × ${options.targetHeight} to ${actualBytes.toLocaleString()} B, above your ${options.maxBytes.toLocaleString()} B ceiling. A stricter encoder or smaller pixel dimensions may reach it.`,
    };
  }
  return {
    failureCategory: "encoder_or_search_limit",
    failureSummary: `Browser encoder maximum-quality ceiling: at quality ${MAX_QUALITY}% and fixed ${options.targetWidth} × ${options.targetHeight} px, this scene compressed to ${actualBytes.toLocaleString()} B, below ${options.minBytes.toLocaleString()} B. Try lossless PNG or allow proportional upscaling if pixels aren't mandatory.`,
  };
}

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
  options: Pick<
    StudioOptions,
    "outputFormat" | "targetWidth" | "targetHeight" | "minBytes" | "maxBytes" | "exactDimensionsRequired"
  >,
): StudioChecklist {
  const belowMinBytes = options.minBytes > 0 && result.byteLength < options.minBytes;
  const aboveMaxBytes = options.maxBytes > 0 && result.byteLength > options.maxBytes;
  const exactDimensions =
    result.width === options.targetWidth && result.height === options.targetHeight;
  const upscaled = result.width > options.targetWidth || result.height > options.targetHeight;
  const exactRequired = options.exactDimensionsRequired !== false;

  return {
    formatMatches: result.format === options.outputFormat,
    dimensionsMatch: exactRequired ? exactDimensions : exactDimensions || upscaled,
    withinSizeRange: !belowMinBytes && !aboveMaxBytes,
    belowMinBytes,
    aboveMaxBytes,
    metadataStripped: !result.unchanged,
    upscaled,
  };
}

function alternativeFormatHint(outputFormat: ImageFormat): string {
  if (outputFormat === "webp") {
    return "Alternative format: switching to JPG at high quality or lossless PNG typically produces a larger file at the same pixel dimensions.";
  }
  if (outputFormat === "jpeg") {
    return "Alternative format: switching to lossless PNG typically produces a larger file at the same pixel dimensions.";
  }
  return "PNG is already lossless; this pixel content compresses tightly at these dimensions.";
}

function buildBelowMinNote(options: StudioOptions, actualBytes: number): string {
  const exactRequired = options.exactDimensionsRequired !== false;
  const qualityPart =
    options.outputFormat === "png"
      ? `Lossless PNG at ${options.targetWidth} × ${options.targetHeight} encoded to ${actualBytes.toLocaleString()} bytes, which is below your ${options.minBytes.toLocaleString()}-byte minimum.`
      : `Highest supported quality (${MAX_QUALITY}%) at ${options.targetWidth} × ${options.targetHeight} produced ${actualBytes.toLocaleString()} bytes, which is below your ${options.minBytes.toLocaleString()}-byte minimum.`;
  const altPart = alternativeFormatHint(options.outputFormat);

  if (exactRequired) {
    return (
      `${qualityPart} ${altPart} Because exact dimensions are marked mandatory, no upscaling or artificial byte padding was performed. ` +
      `If exact dimensions are optional, uncheck "Exact dimensions are mandatory" to allow explicit proportional upscaling; otherwise this dimension and byte combination is impossible in this browser encoder.`
    );
  }
  if (!options.allowUpscaleForMinBytes) {
    return (
      `${qualityPart} ${altPart} Enable "Allow proportional upscaling to reach minimum KB" if larger dimensions are acceptable, or choose a lower minimum size.`
    );
  }
  return (
    `${qualityPart} ${altPart} Even proportional upscaling within browser pixel limits (${MAX_IMAGE_DIMENSION} px / 25 MP) or your maximum byte cap could not satisfy this requested combination.`
  );
}

async function encodeWithinBoundsForDimensions(
  decoded: DecodedImage,
  width: number,
  height: number,
  options: StudioOptions,
  afterDraw: StudioOptions["documentKind"] extends never
    ? never
    : ((context: CanvasRenderingContext2D, w: number, h: number) => void) | undefined,
  onAttempt: () => void,
): Promise<RenderResult> {
  if (options.outputFormat === "png") {
    onAttempt();
    return renderDecodedImage(decoded, {
      outputFormat: "png",
      targetWidth: width,
      targetHeight: height,
      resizeMode: options.resizeMode,
      background: options.background,
      signal: options.signal,
      afterDraw,
    });
  }

  let bestInRange: RenderResult | null = null;
  let smallestResult: RenderResult | null = null;
  let low = MIN_QUALITY;
  let high = MAX_QUALITY;

  while (low <= high) {
    if (options.signal?.aborted) throw new AppError("cancelled");
    onAttempt();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));

    const quality = Math.floor((low + high) / 2);
    const candidate = await renderDecodedImage(decoded, {
      outputFormat: options.outputFormat,
      quality,
      targetWidth: width,
      targetHeight: height,
      resizeMode: options.resizeMode,
      background: options.background,
      signal: options.signal,
      afterDraw,
    });

    if (!smallestResult || candidate.byteLength < smallestResult.byteLength) {
      smallestResult = candidate;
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

  return bestInRange ?? smallestResult!;
}

/**
 * Encodes at requested dimensions (never silently downscaling or padding bytes)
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
    options.documentKind === "signature" && Boolean(options.cleanupSignaturePaper);
  const afterDraw = shouldCleanSignature ? applySignaturePaperCleanup : undefined;
  const resolvedBackground =
    options.background !== undefined
      ? options.background
      : options.documentKind === "photograph" || options.documentKind === "signature"
        ? "#ffffff"
        : undefined;
  const normalizedOptions: StudioOptions = { ...options, background: resolvedBackground };

  const decoded = await decodeImage(file, options.signal);
  let attempts = 0;
  const onAttempt = () => options.onProgress?.(++attempts);

  try {
    if (options.minBytes <= 0 && options.maxBytes <= 0) {
      onAttempt();
      const single = await renderDecodedImage(decoded, {
        outputFormat: normalizedOptions.outputFormat,
        quality: options.fixedQuality ?? DEFAULT_QUALITY,
        targetWidth: normalizedOptions.targetWidth,
        targetHeight: normalizedOptions.targetHeight,
        resizeMode: normalizedOptions.resizeMode,
        background: normalizedOptions.background,
        signal: normalizedOptions.signal,
        afterDraw,
      });
      const singleChecklist = evaluateSizeChecklist(single, normalizedOptions);
      return {
        result: single,
        checklist: singleChecklist,
        ...classifyTargetFailure(singleChecklist, normalizedOptions, single.byteLength),
      };
    }

    let chosen = await encodeWithinBoundsForDimensions(
      decoded,
      normalizedOptions.targetWidth,
      normalizedOptions.targetHeight,
      normalizedOptions,
      afterDraw,
      onAttempt,
    );
    let checklist = evaluateSizeChecklist(chosen, normalizedOptions);

    if (
      checklist.belowMinBytes &&
      normalizedOptions.exactDimensionsRequired === false &&
      normalizedOptions.allowUpscaleForMinBytes
    ) {
      for (const factor of [1.25, 1.5, 1.85, 2.25, 2.8, 3.5]) {
        const upWidth = Math.round(normalizedOptions.targetWidth * factor);
        const upHeight = Math.round(normalizedOptions.targetHeight * factor);
        if (
          upWidth > MAX_IMAGE_DIMENSION ||
          upHeight > MAX_IMAGE_DIMENSION ||
          upWidth * upHeight > MAX_IMAGE_PIXELS
        ) {
          break;
        }
        const candidate = await encodeWithinBoundsForDimensions(
          decoded,
          upWidth,
          upHeight,
          normalizedOptions,
          afterDraw,
          onAttempt,
        );
        const candidateChecklist = evaluateSizeChecklist(candidate, normalizedOptions);
        if (candidateChecklist.withinSizeRange) {
          chosen = candidate;
          checklist = candidateChecklist;
          return {
            result: chosen,
            checklist,
            failureCategory: "none",
            note: `Exact dimensions were marked optional and upscaling was explicitly allowed: scaled proportionally from ${normalizedOptions.targetWidth} × ${normalizedOptions.targetHeight} to ${chosen.width} × ${chosen.height} to satisfy your minimum byte requirement.`,
          };
        }
        if (!candidateChecklist.aboveMaxBytes && candidate.byteLength > chosen.byteLength) {
          chosen = candidate;
          checklist = candidateChecklist;
        }
      }
    }

    let note: string | undefined;
    if (checklist.aboveMaxBytes) {
      note =
        normalizedOptions.outputFormat === "png"
          ? `Lossless PNG at ${normalizedOptions.targetWidth} × ${normalizedOptions.targetHeight} encoded to ${chosen.byteLength.toLocaleString()} bytes, exceeding your ${normalizedOptions.maxBytes.toLocaleString()}-byte limit. Switch output format to JPG or WebP, or reduce target dimensions.`
          : `Even at minimum quality (${MIN_QUALITY}%), ${normalizedOptions.targetWidth} × ${normalizedOptions.targetHeight} encoded to ${chosen.byteLength.toLocaleString()} bytes on this browser, exceeding your ${normalizedOptions.maxBytes.toLocaleString()}-byte limit. Reduce dimensions if allowed, or raise the maximum limit.`;
    } else if (checklist.belowMinBytes) {
      note = buildBelowMinNote(normalizedOptions, chosen.byteLength);
    }

    const failure = classifyTargetFailure(checklist, normalizedOptions, chosen.byteLength);
    return { result: chosen, checklist, ...failure, note };
  } finally {
    decoded.close();
  }
}

/**
 * Shared processing + independent encoded-Blob verification pipeline used by
 * both Application Studio and Exact-Size Image Resizer so validation never trusts
 * encode request arguments blindly.
 */
export async function processAndVerifyApplicationAsset(
  file: File,
  options: StudioOptions,
): Promise<StudioProcessResult> {
  const outcome = await processApplicationAsset(file, options);
  const inspection = await inspectEncodedBlob(outcome.result.blob);
  const verifiedFormat = inspection.format ?? outcome.result.format;
  const checklist = evaluateSizeChecklist(
    {
      format: verifiedFormat,
      width: inspection.width,
      height: inspection.height,
      byteLength: inspection.byteLength,
      unchanged: outcome.result.unchanged,
    },
    options,
  );
  const failure = classifyTargetFailure(checklist, options, inspection.byteLength);
  return {
    ...outcome,
    checklist,
    inspection,
    ...failure,
  };
}
