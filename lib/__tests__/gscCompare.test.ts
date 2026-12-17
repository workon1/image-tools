import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";
import { compareGscDatasets, loadGscExport, parseCsv } from "../../scripts/gsc-compare-lib.mjs";

function makeSyntheticZip(entries: Array<{ name: string; content: string }>): Buffer {
  const localParts: Buffer[] = [];
  const cdParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, "utf8");
    const rawBuf = Buffer.from(entry.content, "utf8");
    const compBuf = zlib.deflateRawSync(rawBuf);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(8, 8); // DEFLATE
    local.writeUInt32LE(compBuf.length, 18);
    local.writeUInt32LE(rawBuf.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);
    localParts.push(local, compBuf);

    const cd = Buffer.alloc(46 + nameBuf.length);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0, 8);
    cd.writeUInt16LE(8, 10);
    cd.writeUInt32LE(compBuf.length, 20);
    cd.writeUInt32LE(rawBuf.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt32LE(offset, 42);
    nameBuf.copy(cd, 46);
    cdParts.push(cd);

    offset += local.length + compBuf.length;
  }

  const cdSize = cdParts.reduce((sum, b) => sum + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...localParts, ...cdParts, eocd]);
}

describe("Search Console CSV and ZIP comparison helper (synthetic fixtures)", () => {
  it("parses quoted CSV fields and compares synthetic baseline vs current ZIP archives cleanly", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gsc-synth-"));
    try {
      const baseCsv = [
        "Top queries,Clicks,Impressions,CTR,Position",
        "\"image reshaper\",9,120,7.5%,2.1",
        "\"image resizer\",0,33,0%,7.42",
      ].join("\n");
      const currCsv = [
        "Top queries,Clicks,Impressions,CTR,Position",
        "\"image reshaper\",11,150,7.33%,1.9",
        "\"image resizer\",4,95,4.21%,5.1",
        "\"compress png to 100kb\",2,\"1,020\",0.2%,11.2",
      ].join("\n");

      const baseZipPath = path.join(tmpDir, "synthetic-baseline.zip");
      const currZipPath = path.join(tmpDir, "synthetic-current.zip");
      fs.writeFileSync(baseZipPath, makeSyntheticZip([{ name: "Queries.csv", content: baseCsv }]));
      fs.writeFileSync(currZipPath, makeSyntheticZip([{ name: "Queries.csv", content: currCsv }]));

      const baseline = loadGscExport(baseZipPath);
      const current = loadGscExport(currZipPath);
      const result = compareGscDatasets(current, baseline) as {
        tables: Record<
          string,
          {
            current: { totalClicks: number; nonBrandedClicks: number; totalImpressions: number };
            baseline: { totalClicks: number } | null;
            deltas: {
              clicksDelta: number;
              impressionsDelta: number;
              nonBrandedClicksDelta: number;
              nonBrandedImpressionsDelta: number;
            } | null;
          }
        >;
      };

      expect(parseCsv(baseCsv)).toHaveLength(2);
      expect(result.tables["Queries.csv"].baseline?.totalClicks).toBe(9);
      expect(result.tables["Queries.csv"].current.totalClicks).toBe(17);
      expect(result.tables["Queries.csv"].current.nonBrandedClicks).toBe(6);
      expect(result.tables["Queries.csv"].current.totalImpressions).toBe(1265);
      expect(result.tables["Queries.csv"].deltas).toEqual({
        clicksDelta: 8,
        impressionsDelta: 1112,
        nonBrandedClicksDelta: 6,
        nonBrandedImpressionsDelta: 1082,
      });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
