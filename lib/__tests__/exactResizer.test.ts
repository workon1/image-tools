import { afterEach, describe, expect, it, vi } from "vitest";
import {
  classifyTargetFailure,
  processAndVerifyApplicationAsset,
  processApplicationAsset,
} from "@/lib/applicationStudio";
import * as inspection from "@/lib/imageInspection";
import * as render from "@/lib/imageRender";
import {
  calculateMegapixels,
  calculateRawRgbaBytes,
  clampPpi,
  pixelsToUnit,
  simplifyAspectRatio,
  unitToPixels,
} from "@/lib/resizeUtils";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("physical unit and PPI conversion math", () => {
  it("converts cm, mm, and inches to rounded pixel dimensions accurately", () => {
    expect(unitToPixels(3.5, "cm", 300)).toBe(413);
    expect(unitToPixels(4.5, "cm", 300)).toBe(531);
    expect(unitToPixels(35, "mm", 300)).toBe(413);
    expect(unitToPixels(45, "mm", 300)).toBe(531);
    expect(unitToPixels(2, "in", 300)).toBe(600);
    expect(unitToPixels(600, "px", 72)).toBe(600);
    expect(pixelsToUnit(600, "in", 300)).toBe(2);
    expect(clampPpi(0)).toBe(1);
    expect(clampPpi(9999)).toBe(1200);
  });
});

describe("exact-size resizer minimum-KB & upscaling governance", () => {
  const source = new File([new Uint8Array(100)], "tiny.jpg", { type: "image/jpeg" });

  function mockTinyRenderPipeline() {
    vi.spyOn(inspection, "decodeImage").mockResolvedValue({
      width: 200,
      height: 200,
      draw: vi.fn(),
      drawRect: vi.fn(),
      close: vi.fn(),
    });
    vi.spyOn(render, "renderDecodedImage").mockImplementation(async (_, options) => {
      const w = options.targetWidth ?? 200;
      const h = options.targetHeight ?? 200;
      const q = options.quality ?? 90;
      // Scale byte count monotonically with area and quality
      const areaFactor = (w * h) / (200 * 200);
      const byteLength = Math.round(q * 150 * areaFactor);
      return {
        blob: new Blob([new Uint8Array(byteLength)], { type: "image/jpeg" }),
        mimeType: "image/jpeg",
        format: "jpeg",
        width: w,
        height: h,
        byteLength,
        quality: q,
      };
    });
  }

  it("never silently upscales when exact dimensions are mandatory", async () => {
    mockTinyRenderPipeline();

    const outcome = await processApplicationAsset(source, {
      documentKind: "generic",
      outputFormat: "jpeg",
      targetWidth: 200,
      targetHeight: 200,
      resizeMode: "stretch",
      minBytes: 20_000,
      maxBytes: 40_000,
      exactDimensionsRequired: true,
      allowUpscaleForMinBytes: false,
    });

    expect(outcome.result.width).toBe(200);
    expect(outcome.result.height).toBe(200);
    expect(outcome.checklist.belowMinBytes).toBe(true);
    expect(outcome.checklist.withinSizeRange).toBe(false);
    expect(outcome.checklist.upscaled).toBe(false);
    expect(outcome.note).toMatch(/Highest supported quality \(100%\)/i);
    expect(outcome.note).toMatch(/lossless PNG/i);
  });

  it("upscales proportionally only when exact dimensions are optional and user opted in", async () => {
    mockTinyRenderPipeline();

    const outcome = await processApplicationAsset(source, {
      documentKind: "generic",
      outputFormat: "jpeg",
      targetWidth: 200,
      targetHeight: 200,
      resizeMode: "stretch",
      minBytes: 20_000,
      maxBytes: 40_000,
      exactDimensionsRequired: false,
      allowUpscaleForMinBytes: true,
    });

    expect(outcome.result.width).toBeGreaterThan(200);
    expect(outcome.result.height).toBe(outcome.result.width);
    expect(outcome.result.byteLength).toBeGreaterThanOrEqual(20_000);
    expect(outcome.result.byteLength).toBeLessThanOrEqual(40_000);
    expect(outcome.checklist.withinSizeRange).toBe(true);
    expect(outcome.checklist.upscaled).toBe(true);
  });

  it("distinguishes mathematically impossible rules from browser encoder limits and runs shared verification", async () => {
    expect(simplifyAspectRatio(1920, 1080)).toEqual({ label: "16:9", decimal: "1.778:1" });
    expect(calculateMegapixels(1200, 800)).toBe(0.96);
    expect(calculateRawRgbaBytes(100, 100)).toBe(40_000);

    // Fixed-dim PNG failing Canvas target (e.g. 800x600 PNG under 1 KB) -> encoder_or_search_limit,
    // NOT mathematically_impossible (monochrome 800x600 PNGs can be ~138 B in indexed encoders).
    const pngCanvasLimit = classifyTargetFailure(
      {
        formatMatches: true,
        dimensionsMatch: true,
        withinSizeRange: false,
        belowMinBytes: false,
        aboveMaxBytes: true,
        metadataStripped: true,
        upscaled: false,
      },
      {
        outputFormat: "png",
        targetWidth: 800,
        targetHeight: 600,
        minBytes: 0,
        maxBytes: 1_000,
        exactDimensionsRequired: true,
      },
      11_908,
    );
    expect(pngCanvasLimit.failureCategory).toBe("encoder_or_search_limit");
    expect(pngCanvasLimit.failureSummary).toMatch(/32-bit RGBA PNG/i);

    // 138 B monochrome 800x600 PNG ceiling is >= 60 B header floor -> not mathematically_impossible
    const pngSmallValidCeiling = classifyTargetFailure(
      {
        formatMatches: true,
        dimensionsMatch: true,
        withinSizeRange: false,
        belowMinBytes: false,
        aboveMaxBytes: true,
        metadataStripped: true,
        upscaled: false,
      },
      {
        outputFormat: "png",
        targetWidth: 800,
        targetHeight: 600,
        minBytes: 0,
        maxBytes: 138,
        exactDimensionsRequired: true,
      },
      11_908,
    );
    expect(pngSmallValidCeiling.failureCategory).toBe("encoder_or_search_limit");

    // True mathematical contradictions: min > max or ceiling < 60 B header overhead
    const minOverMax = classifyTargetFailure(
      {
        formatMatches: true,
        dimensionsMatch: true,
        withinSizeRange: false,
        belowMinBytes: false,
        aboveMaxBytes: true,
        metadataStripped: true,
        upscaled: false,
      },
      {
        outputFormat: "jpeg",
        targetWidth: 800,
        targetHeight: 600,
        minBytes: 50_000,
        maxBytes: 10_000,
        exactDimensionsRequired: true,
      },
      12_000,
    );
    expect(minOverMax.failureCategory).toBe("mathematically_impossible");

    const belowHeaderOverhead = classifyTargetFailure(
      {
        formatMatches: true,
        dimensionsMatch: true,
        withinSizeRange: false,
        belowMinBytes: false,
        aboveMaxBytes: true,
        metadataStripped: true,
        upscaled: false,
      },
      {
        outputFormat: "png",
        targetWidth: 800,
        targetHeight: 600,
        minBytes: 0,
        maxBytes: 40,
        exactDimensionsRequired: true,
      },
      11_908,
    );
    expect(belowHeaderOverhead.failureCategory).toBe("mathematically_impossible");

    // JPEG Q10 floor > maxBytes -> encoder_or_search_limit
    const jpgEncoderFloor = classifyTargetFailure(
      {
        formatMatches: true,
        dimensionsMatch: true,
        withinSizeRange: false,
        belowMinBytes: false,
        aboveMaxBytes: true,
        metadataStripped: true,
        upscaled: false,
      },
      {
        outputFormat: "jpeg",
        targetWidth: 1200,
        targetHeight: 800,
        minBytes: 0,
        maxBytes: 100_000,
        exactDimensionsRequired: true,
      },
      171_176,
    );
    expect(jpgEncoderFloor.failureCategory).toBe("encoder_or_search_limit");

    // Shared pipeline verifies encoded output via inspectEncodedBlob
    mockTinyRenderPipeline();
    vi.spyOn(inspection, "inspectEncodedBlob").mockResolvedValue({
      format: "jpeg",
      width: 200,
      height: 200,
      byteLength: 15_000,
      hasTransparency: false,
    });
    const verified = await processAndVerifyApplicationAsset(source, {
      documentKind: "photograph",
      outputFormat: "jpeg",
      targetWidth: 200,
      targetHeight: 200,
      resizeMode: "crop",
      minBytes: 20_000,
      maxBytes: 50_000,
      exactDimensionsRequired: true,
    });
    expect(verified.failureCategory).toBe("encoder_or_search_limit");
    expect(verified.inspection?.byteLength).toBe(15_000);
  });
});
