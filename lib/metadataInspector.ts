export type MetadataCategory =
  | "exif"
  | "gps"
  | "xmp"
  | "icc"
  | "iptc"
  | "comment"
  | "resolution"
  | "text";

export type MetadataFinding = {
  category: MetadataCategory;
  key: string;
  value: string;
};

export type MetadataReport = {
  container: "jpeg" | "png" | "webp" | "unknown";
  byteLength: number;
  hasLocationData: boolean;
  hasCameraOrExifData: boolean;
  hasTextOrXmp: boolean;
  hasColorProfile: boolean;
  reportedPpi?: { x: number; y: number; unit: string };
  segments: string[];
  unparsedSegments: string[];
  truncated: boolean;
  findings: MetadataFinding[];
};

const EXIF_TAG_NAMES: Record<number, string> = {
  0x010e: "ImageDescription",
  0x010f: "Make",
  0x0110: "Model",
  0x0112: "Orientation",
  0x011a: "XResolution",
  0x011b: "YResolution",
  0x0128: "ResolutionUnit",
  0x0131: "Software",
  0x0132: "DateTime",
  0x013b: "Artist",
  0x8298: "Copyright",
  0x829a: "ExposureTime",
  0x829d: "FNumber",
  0x8827: "ISOSpeedRatings",
  0x9003: "DateTimeOriginal",
  0x9004: "CreateDate",
  0x920a: "FocalLength",
  0xa001: "ColorSpace",
  0xa430: "CameraOwnerName",
  0xa431: "BodySerialNumber",
  0xa433: "LensMake",
  0xa434: "LensModel",
};

const GPS_TAG_NAMES: Record<number, string> = {
  0x0001: "GPSLatitudeRef",
  0x0002: "GPSLatitude",
  0x0003: "GPSLongitudeRef",
  0x0004: "GPSLongitude",
  0x0005: "GPSAltitudeRef",
  0x0006: "GPSAltitude",
  0x0007: "GPSTimeStamp",
  0x001d: "GPSDateStamp",
};

function readFourCC(view: DataView, start: number): string {
  if (start + 4 > view.byteLength) return "";
  return String.fromCharCode(
    view.getUint8(start),
    view.getUint8(start + 1),
    view.getUint8(start + 2),
    view.getUint8(start + 3),
  );
}

function readAscii(view: DataView, start: number, length: number): string {
  const end = Math.min(view.byteLength, start + length);
  let out = "";
  for (let i = start; i < end; i += 1) {
    const code = view.getUint8(i);
    if (code === 0) break;
    if (code >= 32 && code <= 126) out += String.fromCharCode(code);
  }
  return out.trim();
}

function readU16(view: DataView, offset: number, littleEndian: boolean): number {
  return offset + 2 <= view.byteLength ? view.getUint16(offset, littleEndian) : 0;
}

function readU32(view: DataView, offset: number, littleEndian: boolean): number {
  return offset + 4 <= view.byteLength ? view.getUint32(offset, littleEndian) : 0;
}

function readRational(view: DataView, offset: number, littleEndian: boolean): number | null {
  if (offset + 8 > view.byteLength) return null;
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  if (den === 0) return null;
  return num / den;
}

function formatExifEntryValue(
  view: DataView,
  tiffStart: number,
  entryOffset: number,
  littleEndian: boolean,
): string {
  const type = readU16(view, entryOffset + 2, littleEndian);
  const count = readU32(view, entryOffset + 4, littleEndian);
  const valueField = entryOffset + 8;

  const typeSize = type === 1 || type === 2 || type === 7 ? 1 : type === 3 ? 2 : type === 4 || type === 9 ? 4 : type === 5 || type === 10 ? 8 : 0;
  if (typeSize === 0 || count === 0) return "";
  const totalBytes = count * typeSize;
  const dataOffset = totalBytes <= 4 ? valueField : tiffStart + readU32(view, valueField, littleEndian);
  if (dataOffset < tiffStart || dataOffset + totalBytes > view.byteLength) return "";

  if (type === 2) {
    return readAscii(view, dataOffset, Math.min(totalBytes, 128));
  }
  if (type === 3) {
    const vals: number[] = [];
    for (let i = 0; i < Math.min(count, 4); i += 1) {
      vals.push(readU16(view, dataOffset + i * 2, littleEndian));
    }
    return vals.join(", ");
  }
  if (type === 4) {
    return String(readU32(view, dataOffset, littleEndian));
  }
  if (type === 5) {
    const vals: string[] = [];
    for (let i = 0; i < Math.min(count, 3); i += 1) {
      const r = readRational(view, dataOffset + i * 8, littleEndian);
      if (r !== null) vals.push(Number.isInteger(r) ? String(r) : r.toFixed(2));
    }
    return vals.join(" ");
  }
  return `${totalBytes} bytes`;
}

function parseTiffIfd(
  view: DataView,
  tiffStart: number,
  ifdRelativeOffset: number,
  littleEndian: boolean,
  isGps: boolean,
  findings: MetadataFinding[],
  depth = 0,
): void {
  if (depth > 3 || ifdRelativeOffset <= 0) return;
  const ifdStart = tiffStart + ifdRelativeOffset;
  if (ifdStart + 2 > view.byteLength) return;

  const entryCount = Math.min(256, readU16(view, ifdStart, littleEndian));
  const table = isGps ? GPS_TAG_NAMES : EXIF_TAG_NAMES;

  for (let i = 0; i < entryCount; i += 1) {
    const entryOffset = ifdStart + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;

    const tag = readU16(view, entryOffset, littleEndian);
    if (!isGps && (tag === 0x8769 || tag === 0x8825)) {
      const subOffset = readU32(view, entryOffset + 8, littleEndian);
      parseTiffIfd(view, tiffStart, subOffset, littleEndian, tag === 0x8825, findings, depth + 1);
      continue;
    }

    const name = table[tag];
    if (!name) continue;
    const formatted = formatExifEntryValue(view, tiffStart, entryOffset, littleEndian);
    if (formatted) {
      findings.push({
        category: isGps ? "gps" : tag === 0x011a || tag === 0x011b || tag === 0x0128 ? "resolution" : "exif",
        key: name,
        value: formatted,
      });
    }
  }
}

function inspectJpeg(view: DataView, report: MetadataReport): void {
  let offset = 2;
  let guard = 0;

  while (offset + 4 <= view.byteLength && guard < 512) {
    guard += 1;
    if (view.getUint8(offset) !== 0xff) {
      report.truncated = true;
      break;
    }
    while (offset < view.byteLength && view.getUint8(offset) === 0xff) offset += 1;
    if (offset >= view.byteLength) {
      report.truncated = true;
      break;
    }

    const marker = view.getUint8(offset);
    offset += 1;
    if (marker === 0xda || marker === 0xd9) break; // SOS or EOI
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > view.byteLength) {
      report.truncated = true;
      break;
    }

    const segLength = view.getUint16(offset, false);
    if (segLength < 2 || offset + segLength > view.byteLength) {
      report.truncated = true;
      break;
    }
    const payloadStart = offset + 2;
    const payloadLen = segLength - 2;

    if (marker === 0xe0 && payloadLen >= 14 && readAscii(view, payloadStart, 5) === "JFIF") {
      report.segments.push("APP0 (JFIF)");
      const units = view.getUint8(payloadStart + 7);
      const xDensity = view.getUint16(payloadStart + 8, false);
      const yDensity = view.getUint16(payloadStart + 10, false);
      const unitLabel = units === 1 ? "PPI" : units === 2 ? "PPCM" : "ratio";
      if (units === 1 && xDensity > 0 && yDensity > 0) {
        report.reportedPpi = { x: xDensity, y: yDensity, unit: "PPI" };
      }
      report.findings.push({
        category: "resolution",
        key: "JFIF Density",
        value: `${xDensity} × ${yDensity} (${unitLabel})`,
      });
    } else if (marker === 0xe1) {
      const header = readAscii(view, payloadStart, 6);
      if (header === "Exif" && payloadLen >= 14) {
        report.segments.push("APP1 (EXIF)");
        report.hasCameraOrExifData = true;
        const tiffStart = payloadStart + 6;
        const endianMark = readAscii(view, tiffStart, 2);
        const littleEndian = endianMark === "II";
        if (littleEndian || endianMark === "MM") {
          const ifd0Offset = readU32(view, tiffStart + 4, littleEndian);
          const beforeCount = report.findings.length;
          parseTiffIfd(view, tiffStart, ifd0Offset, littleEndian, false, report.findings);
          if (report.findings.some((f) => f.category === "gps")) {
            report.hasLocationData = true;
          }
          if (report.findings.length === beforeCount) {
            report.findings.push({
              category: "exif",
              key: "EXIF Segment",
              value: `${payloadLen.toLocaleString()} bytes present`,
            });
          }
        } else {
          report.truncated = true;
        }
      } else if (readAscii(view, payloadStart, 29).includes("ns.adobe.com/xap")) {
        report.segments.push("APP1 (XMP)");
        report.hasTextOrXmp = true;
        report.findings.push({
          category: "xmp",
          key: "Adobe XMP Packet",
          value: `${payloadLen.toLocaleString()} bytes`,
        });
      } else {
        report.unparsedSegments.push("APP1 (unrecognized)");
      }
    } else if (marker === 0xe2 && readAscii(view, payloadStart, 11) === "ICC_PROFILE") {
      report.segments.push("APP2 (ICC Profile)");
      report.hasColorProfile = true;
      report.findings.push({
        category: "icc",
        key: "ICC Color Profile",
        value: `${payloadLen.toLocaleString()} bytes`,
      });
    } else if (marker === 0xed) {
      report.segments.push("APP13 (IPTC/Photoshop)");
      report.hasCameraOrExifData = true;
      report.findings.push({
        category: "iptc",
        key: "IPTC / Photoshop Block",
        value: `${payloadLen.toLocaleString()} bytes`,
      });
    } else if (marker === 0xfe) {
      report.segments.push("COM (Comment)");
      report.hasTextOrXmp = true;
      const text = readAscii(view, payloadStart, Math.min(payloadLen, 120));
      report.findings.push({
        category: "comment",
        key: "JPEG Comment",
        value: text || `${payloadLen.toLocaleString()} bytes`,
      });
    } else if (marker >= 0xe0 && marker <= 0xef) {
      report.unparsedSegments.push(`APP${marker - 0xe0}`);
    }

    offset += segLength;
  }
}

function inspectPng(view: DataView, report: MetadataReport): void {
  let offset = 8;
  let guard = 0;

  while (offset + 12 <= view.byteLength && guard < 1024) {
    guard += 1;
    const len = view.getUint32(offset, false);
    const type = readAscii(view, offset + 4, 4);
    const dataStart = offset + 8;
    if (dataStart + len + 4 > view.byteLength) {
      report.truncated = true;
      break;
    }

    if (type !== "IDAT" && type !== "IHDR" && type !== "IEND") {
      report.segments.push(type);
    }

    if (type === "pHYs" && len >= 9) {
      const ppuX = view.getUint32(dataStart, false);
      const ppuY = view.getUint32(dataStart + 4, false);
      const unit = view.getUint8(dataStart + 8);
      if (unit === 1 && ppuX > 0 && ppuY > 0) {
        const ppiX = Math.round(ppuX * 0.0254);
        const ppiY = Math.round(ppuY * 0.0254);
        report.reportedPpi = { x: ppiX, y: ppiY, unit: "PPI" };
        report.findings.push({
          category: "resolution",
          key: "PNG pHYs Chunk",
          value: `${ppiX} × ${ppiY} PPI (${ppuX} × ${ppuY} px/m)`,
        });
      } else {
        report.findings.push({
          category: "resolution",
          key: "PNG pHYs Aspect",
          value: `${ppuX}:${ppuY} (uncalibrated ratio)`,
        });
      }
    } else if (type === "eXIf") {
      report.hasCameraOrExifData = true;
      report.findings.push({
        category: "exif",
        key: "PNG eXIf Chunk",
        value: `${len.toLocaleString()} bytes`,
      });
    } else if (type === "iCCP") {
      report.hasColorProfile = true;
      const profileName = readAscii(view, dataStart, Math.min(len, 64));
      report.findings.push({
        category: "icc",
        key: "ICC Profile (iCCP)",
        value: profileName ? `${profileName} (${len.toLocaleString()} bytes)` : `${len.toLocaleString()} bytes`,
      });
    } else if (type === "tEXt" || type === "iTXt" || type === "zTXt") {
      report.hasTextOrXmp = true;
      const keyword = readAscii(view, dataStart, Math.min(len, 40));
      if (keyword.toLowerCase().includes("xmp")) {
        report.findings.push({
          category: "xmp",
          key: `PNG ${type} (${keyword})`,
          value: `${len.toLocaleString()} bytes`,
        });
      } else {
        report.findings.push({
          category: "text",
          key: `PNG ${type} (${keyword || "Text"})`,
          value: `${len.toLocaleString()} bytes`,
        });
      }
    } else if (type === "tIME" && len >= 7) {
      report.hasTextOrXmp = true;
      const year = view.getUint16(dataStart, false);
      const month = view.getUint8(dataStart + 2);
      const day = view.getUint8(dataStart + 3);
      report.findings.push({
        category: "text",
        key: "PNG tIME",
        value: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      });
    } else if (
      type !== "IHDR" &&
      type !== "PLTE" &&
      type !== "IDAT" &&
      type !== "IEND" &&
      type !== "tRNS" &&
      type !== "gAMA" &&
      type !== "cHRM" &&
      type !== "sRGB" &&
      type !== "bKGD"
    ) {
      report.unparsedSegments.push(type || "unknown");
    }

    offset = dataStart + len + 4;
    if (type === "IEND") break;
  }
}

function inspectWebp(view: DataView, report: MetadataReport): void {
  let offset = 12;
  let guard = 0;

  while (offset + 8 <= view.byteLength && guard < 256) {
    guard += 1;
    const chunkId = readFourCC(view, offset);
    const size = view.getUint32(offset + 4, true);
    const payloadStart = offset + 8;
    const paddedSize = size + (size % 2);
    if (payloadStart + size > view.byteLength) {
      report.truncated = true;
      break;
    }

    if (chunkId === "EXIF") {
      report.segments.push("EXIF");
      report.hasCameraOrExifData = true;
      report.findings.push({
        category: "exif",
        key: "WebP EXIF Chunk",
        value: `${size.toLocaleString()} bytes`,
      });
    } else if (chunkId === "XMP ") {
      report.segments.push("XMP");
      report.hasTextOrXmp = true;
      report.findings.push({
        category: "xmp",
        key: "WebP XMP Chunk",
        value: `${size.toLocaleString()} bytes`,
      });
    } else if (chunkId === "ICCP") {
      report.segments.push("ICCP");
      report.hasColorProfile = true;
      report.findings.push({
        category: "icc",
        key: "WebP ICCP Chunk",
        value: `${size.toLocaleString()} bytes`,
      });
    } else if (
      chunkId !== "VP8 " &&
      chunkId !== "VP8L" &&
      chunkId !== "VP8X" &&
      chunkId !== "ALPH" &&
      chunkId !== "ANIM" &&
      chunkId !== "ANMF"
    ) {
      report.unparsedSegments.push(chunkId.trim() || "unknown");
    }

    offset = payloadStart + paddedSize;
  }
}

function readBlobBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (typeof blob.arrayBuffer === "function") {
    return blob.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file bytes"));
    reader.readAsArrayBuffer(blob);
  });
}

/**
 * Parses binary container headers directly in browser memory without decoding
 * or altering image bytes. Inspects up to the full Blob buffer safely.
 */
export async function inspectImageMetadata(blob: Blob): Promise<MetadataReport> {
  const buffer = await readBlobBuffer(blob);
  const view = new DataView(buffer);

  const report: MetadataReport = {
    container: "unknown",
    byteLength: blob.size,
    hasLocationData: false,
    hasCameraOrExifData: false,
    hasTextOrXmp: false,
    hasColorProfile: false,
    segments: [],
    unparsedSegments: [],
    truncated: false,
    findings: [],
  };

  if (view.byteLength >= 3 && view.getUint8(0) === 0xff && view.getUint8(1) === 0xd8 && view.getUint8(2) === 0xff) {
    report.container = "jpeg";
    inspectJpeg(view, report);
  } else if (
    view.byteLength >= 8 &&
    view.getUint32(0, false) === 0x89504e47 &&
    view.getUint32(4, false) === 0x0d0a1a0a
  ) {
    report.container = "png";
    inspectPng(view, report);
  } else if (
    view.byteLength >= 12 &&
    readAscii(view, 0, 4) === "RIFF" &&
    readAscii(view, 8, 4) === "WEBP"
  ) {
    report.container = "webp";
    inspectWebp(view, report);
  }

  return report;
}
