import { describe, expect, it } from "vitest";
import { getPublishedApplicationPresets, VERIFIED_PRESET_CANDIDATES } from "@/lib/applicationPresets";
import { cleanSignaturePixels, clampKbToBytes, evaluateSizeChecklist } from "@/lib/applicationStudio";

describe("application preset governance", () => {
  it("never exposes unapproved or expired presets before human review", () => {
    expect(getPublishedApplicationPresets()).toEqual([]);
    expect(VERIFIED_PRESET_CANDIDATES.length).toBeGreaterThanOrEqual(3);
    for (const preset of VERIFIED_PRESET_CANDIDATES) {
      expect(preset.approved).toBe(false);
      expect(preset.authority).toBeTruthy();
      expect(preset.officialNoticeUrl).toMatch(/^https:\/\//);
      expect(preset.verifiedOn).toBe("2026-12-16");
      expect(preset.quotedRequirement.length).toBeGreaterThan(20);
    }
  });
});

describe("signature cleanup and validation checklist", () => {
  it("lifts light off-white paper while preserving dark ink strokes", () => {
    // Pixel 0: dark black ink (20, 22, 25); Pixels 1..9: dull warm paper (225, 220, 210)
    const pixels = new Uint8ClampedArray(10 * 4);
    pixels[0] = 20;
    pixels[1] = 22;
    pixels[2] = 25;
    pixels[3] = 255;
    for (let i = 1; i < 10; i += 1) {
      pixels[i * 4] = 225;
      pixels[i * 4 + 1] = 220;
      pixels[i * 4 + 2] = 210;
      pixels[i * 4 + 3] = 255;
    }

    cleanSignaturePixels(pixels);

    // Dark ink remains untouched
    expect(pixels[0]).toBe(20);
    expect(pixels[1]).toBe(22);
    expect(pixels[2]).toBe(25);
    // Paper background is whitened cleanly
    expect(pixels[4]).toBe(255);
    expect(pixels[5]).toBe(255);
    expect(pixels[6]).toBe(255);
  });

  it("validates exact byte range, format, and pixel dimensions", () => {
    expect(clampKbToBytes(20)).toBe(20_000);
    expect(clampKbToBytes(0)).toBe(0);

    expect(
      evaluateSizeChecklist(
        { format: "jpeg", width: 350, height: 500, byteLength: 45_000, unchanged: false },
        { outputFormat: "jpeg", targetWidth: 350, targetHeight: 500, minBytes: 20_000, maxBytes: 100_000 },
      ),
    ).toEqual({
      formatMatches: true,
      dimensionsMatch: true,
      withinSizeRange: true,
      belowMinBytes: false,
      aboveMaxBytes: false,
      metadataStripped: true,
      upscaled: false,
    });

    expect(
      evaluateSizeChecklist(
        { format: "jpeg", width: 350, height: 500, byteLength: 8_500, unchanged: false },
        { outputFormat: "jpeg", targetWidth: 350, targetHeight: 500, minBytes: 10_000, maxBytes: 20_000 },
      ),
    ).toMatchObject({
      withinSizeRange: false,
      belowMinBytes: true,
      aboveMaxBytes: false,
    });

    expect(
      evaluateSizeChecklist(
        { format: "jpeg", width: 600, height: 800, byteLength: 171_000, unchanged: false },
        { outputFormat: "jpeg", targetWidth: 600, targetHeight: 800, minBytes: 0, maxBytes: 100_000 },
      ),
    ).toMatchObject({
      withinSizeRange: false,
      belowMinBytes: false,
      aboveMaxBytes: true,
    });
  });
});
