import { beforeEach, describe, expect, it, vi } from "vitest";
import { compressToMaxBytes } from "@/lib/imageCompression";
import * as render from "@/lib/imageRender";
import * as inspection from "@/lib/imageInspection";
const source = new File([new Uint8Array(2000)], "test.jpg", { type: "image/jpeg" });
const close = vi.fn();
beforeEach(() => {
  close.mockClear();
  vi.spyOn(inspection, "decodeImage").mockResolvedValue({
    width: 1200,
    height: 800,
    draw: vi.fn(),
    drawRect: vi.fn(),
    close,
  });
});
describe("bounded compression", () => {
  it("decodes once, finds an output under the cap and closes the source", async () => {
    const encode = vi.spyOn(render, "renderDecodedImage").mockImplementation(async (_, o) => {
      const size = (o.quality ?? 80) * 10;
      return {
        blob: new Blob([new Uint8Array(size)], { type: "image/jpeg" }),
        format: "jpeg",
        mimeType: "image/jpeg",
        width: 1200,
        height: 800,
        byteLength: size,
        quality: o.quality,
      };
    });
    const result = await compressToMaxBytes(source, {
      maxBytes: 505,
      outputFormat: "jpeg",
      width: 1200,
      height: 800,
    });
    expect(result.byteLength).toBeLessThanOrEqual(505);
    expect(result.quality).toBe(50);
    expect(inspection.decodeImage).toHaveBeenCalledTimes(1);
    expect(encode.mock.calls.length).toBeLessThanOrEqual(7);
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("reports an unreachable target and still releases memory", async () => {
    const encode = vi.spyOn(render, "renderDecodedImage").mockResolvedValue({
      blob: new Blob(["large"]),
      format: "jpeg",
      mimeType: "image/jpeg",
      width: 16,
      height: 16,
      byteLength: 500,
    });
    await expect(
      compressToMaxBytes(source, { maxBytes: 1, outputFormat: "jpeg", width: 16, height: 16 }),
    ).rejects.toMatchObject({ code: "conversion_failed" });
    expect(encode.mock.calls.length).toBeLessThanOrEqual(7);
    expect(close).toHaveBeenCalledOnce();
  });
  it("honors cancellation before work and does not decode", async () => {
    const c = new AbortController();
    c.abort();
    await expect(
      compressToMaxBytes(source, {
        maxBytes: 500,
        outputFormat: "jpeg",
        width: 1200,
        height: 800,
        signal: c.signal,
      }),
    ).rejects.toMatchObject({ code: "cancelled" });
    expect(inspection.decodeImage).not.toHaveBeenCalled();
  });
  it("labels an original already under the target as unchanged", async () => {
    const result = await compressToMaxBytes(source, {
      maxBytes: 3000,
      sourceFormat: "jpeg",
      outputFormat: "jpeg",
      width: 1200,
      height: 800,
    });
    expect(result.unchanged).toBe(true);
    expect(result.blob).toBe(source);
    expect(inspection.decodeImage).not.toHaveBeenCalled();
  });
});
