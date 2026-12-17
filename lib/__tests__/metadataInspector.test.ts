import { describe, expect, it } from "vitest";
import { inspectImageMetadata } from "@/lib/metadataInspector";

function buildSyntheticExifJpeg(): Blob {
  // Minimal JPEG SOI + APP0 (JFIF 300 PPI) + APP1 (Exif IFD0 with Make="CamTest" and GPS IFD) + APP1 XMP + EOI
  const makeStr = "CamTest\0";
  // TIFF header (big endian): MM, 42, offset 8
  // IFD0 @ 8: 2 entries -> Make (0x010F, ASCII, len 8, val@38), GPSInfo (0x8825, LONG, len 1, val@46)
  // 2 + 24 + 4 (next IFD=0) = 30 bytes => IFD0 ends at 38
  // @38: "CamTest\0" (8 bytes => ends at 46)
  // GPS IFD @ 46: 1 entry -> GPSLatitudeRef (0x0001, ASCII, len 2, "N\0\0\0")
  const tiff = new Uint8Array(64);
  const tv = new DataView(tiff.buffer);
  tiff[0] = 0x4d;
  tiff[1] = 0x4d; // MM
  tv.setUint16(2, 42, false);
  tv.setUint32(4, 8, false);
  // IFD0
  tv.setUint16(8, 2, false);
  // Entry 1: Make
  tv.setUint16(10, 0x010f, false);
  tv.setUint16(12, 2, false);
  tv.setUint32(14, makeStr.length, false);
  tv.setUint32(18, 38, false);
  // Entry 2: GPS IFD pointer
  tv.setUint16(22, 0x8825, false);
  tv.setUint16(24, 4, false);
  tv.setUint32(26, 1, false);
  tv.setUint32(30, 46, false);
  tv.setUint32(34, 0, false);
  for (let i = 0; i < makeStr.length; i += 1) tiff[38 + i] = makeStr.charCodeAt(i);
  // GPS IFD @ 46
  tv.setUint16(46, 1, false);
  tv.setUint16(48, 0x0001, false);
  tv.setUint16(50, 2, false);
  tv.setUint32(52, 2, false);
  tiff[56] = 0x4e; // 'N'
  tiff[57] = 0x00;

  const exifHeader = new TextEncoder().encode("Exif\0\0");
  const app1Payload = new Uint8Array(exifHeader.length + tiff.length);
  app1Payload.set(exifHeader, 0);
  app1Payload.set(tiff, exifHeader.length);
  const app1Len = app1Payload.length + 2;

  const app0 = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10,
    0x4a, 0x46, 0x49, 0x46, 0x00,
    0x01, 0x01, 0x01, // unit=1 (PPI)
    0x01, 0x2c, 0x01, 0x2c, // 300 x 300
    0x00, 0x00,
  ]);

  const bytes = new Uint8Array(2 + app0.length + 4 + app1Payload.length + 2);
  let p = 0;
  bytes[p++] = 0xff;
  bytes[p++] = 0xd8;
  bytes.set(app0, p);
  p += app0.length;
  bytes[p++] = 0xff;
  bytes[p++] = 0xe1;
  bytes[p++] = (app1Len >> 8) & 0xff;
  bytes[p++] = app1Len & 0xff;
  bytes.set(app1Payload, p);
  p += app1Payload.length;
  bytes[p++] = 0xff;
  bytes[p++] = 0xd9;

  return new Blob([bytes], { type: "image/jpeg" });
}

function buildSyntheticPng(): Blob {
  // PNG signature + pHYs (11811 px/m -> 300 PPI) + tEXt ("Software\0Tool") + IEND
  const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  function chunk(type: string, data: Uint8Array): ArrayBuffer {
    const out = new Uint8Array(12 + data.length);
    const dv = new DataView(out.buffer);
    dv.setUint32(0, data.length, false);
    for (let i = 0; i < 4; i += 1) out[4 + i] = type.charCodeAt(i);
    out.set(data, 8);
    return out.buffer;
  }
  const physData = new Uint8Array(9);
  const pv = new DataView(physData.buffer);
  pv.setUint32(0, 11811, false);
  pv.setUint32(4, 11811, false);
  physData[8] = 1;
  const textData = new TextEncoder().encode("Software\0UnitTest");

  const c1 = chunk("pHYs", physData);
  const c2 = chunk("tEXt", textData);
  const c3 = chunk("IEND", new Uint8Array(0));
  return new Blob([sig, c1, c2, c3], { type: "image/png" });
}

function buildSyntheticWebp(): Blob {
  function riffChunk(fourcc: string, payload: Uint8Array): Uint8Array {
    const padded = payload.length + (payload.length % 2);
    const out = new Uint8Array(8 + padded);
    for (let i = 0; i < 4; i += 1) out[i] = fourcc.charCodeAt(i);
    const dv = new DataView(out.buffer);
    dv.setUint32(4, payload.length, true);
    out.set(payload, 8);
    return out;
  }

  const vp8x = riffChunk("VP8X", new Uint8Array(10));
  const exif = riffChunk("EXIF", new TextEncoder().encode("ExifTest"));
  const xmp = riffChunk("XMP ", new TextEncoder().encode("<x:xmpmeta/>"));
  const iccp = riffChunk("ICCP", new Uint8Array([1, 2, 3, 4]));

  const bodyLen = 4 + vp8x.length + exif.length + xmp.length + iccp.length;
  const header = new Uint8Array(12);
  header.set(new TextEncoder().encode("RIFF"), 0);
  new DataView(header.buffer).setUint32(4, bodyLen, true);
  header.set(new TextEncoder().encode("WEBP"), 8);

  return new Blob(
    [header.buffer, vp8x.buffer, exif.buffer, xmp.buffer, iccp.buffer] as BlobPart[],
    { type: "image/webp" },
  );
}

describe("metadataInspector binary container parsing", () => {
  it("extracts JPEG JFIF PPI, EXIF camera tags, and GPS markers cleanly", async () => {
    const report = await inspectImageMetadata(buildSyntheticExifJpeg());
    expect(report.container).toBe("jpeg");
    expect(report.hasCameraOrExifData).toBe(true);
    expect(report.hasLocationData).toBe(true);
    expect(report.truncated).toBe(false);
    expect(report.reportedPpi).toEqual({ x: 300, y: 300, unit: "PPI" });
    expect(report.findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: "Make", value: "CamTest" }),
        expect.objectContaining({ key: "GPSLatitudeRef", value: "N" }),
      ]),
    );
  });

  it("extracts PNG pHYs resolution and tEXt metadata chunks", async () => {
    const report = await inspectImageMetadata(buildSyntheticPng());
    expect(report.container).toBe("png");
    expect(report.hasLocationData).toBe(false);
    expect(report.hasTextOrXmp).toBe(true);
    expect(report.truncated).toBe(false);
    expect(report.reportedPpi).toEqual({ x: 300, y: 300, unit: "PPI" });
    expect(report.findings).toEqual(
      expect.arrayContaining([expect.objectContaining({ category: "text", key: "PNG tEXt (Software)" })]),
    );
  });

  it("extracts WebP EXIF, XMP, and ICCP chunks cleanly", async () => {
    const report = await inspectImageMetadata(buildSyntheticWebp());
    expect(report.container).toBe("webp");
    expect(report.hasCameraOrExifData).toBe(true);
    expect(report.hasTextOrXmp).toBe(true);
    expect(report.hasColorProfile).toBe(true);
    expect(report.truncated).toBe(false);
    expect(report.findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: "WebP EXIF Chunk" }),
        expect.objectContaining({ key: "WebP XMP Chunk" }),
        expect.objectContaining({ key: "WebP ICCP Chunk" }),
      ]),
    );
  });

  it("flags truncated headers and unrecognized APPn segments without claiming metadata absent", async () => {
    const broken = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0xff, 0xff])]);
    const brokenReport = await inspectImageMetadata(broken);
    expect(brokenReport.container).toBe("jpeg");
    expect(brokenReport.truncated).toBe(true);

    const unknownApp = new Blob([
      new Uint8Array([0xff, 0xd8, 0xff, 0xec, 0x00, 0x06, 1, 2, 3, 4, 0xff, 0xd9]),
    ]);
    const unknownAppReport = await inspectImageMetadata(unknownApp);
    expect(unknownAppReport.unparsedSegments).toContain("APP12");
  });
});
