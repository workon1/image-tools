import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  const clean = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== "")) rows.push(row);
  }
  if (rows.length === 0) return [];
  const headers = rows[0];
  return rows.slice(1).map((cols) => {
    const obj = {};
    for (let i = 0; i < headers.length; i += 1) {
      obj[headers[i]] = cols[i] ?? "";
    }
    return obj;
  });
}

function parseNumber(val) {
  if (typeof val === "number") return val;
  if (!val) return 0;
  const normalized = String(val).replace(/[,%]/g, "").trim();
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Extracts entries from an uncompressed (method 0) or DEFLATE (method 8) ZIP buffer
 * using Node's built-in zlib so no external dependencies are required.
 */
export function extractZipCsvFiles(zipBuffer) {
  const view = new DataView(zipBuffer.buffer, zipBuffer.byteOffset, zipBuffer.byteLength);
  // Locate End of Central Directory (signature 0x06054b50)
  let eocdOffset = -1;
  for (let i = Math.max(0, zipBuffer.length - 65557); i <= zipBuffer.length - 22; i += 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
    }
  }
  if (eocdOffset < 0) {
    throw new Error("Invalid ZIP file: End of Central Directory record not found.");
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);
  const files = {};

  for (let n = 0; n < totalEntries; n += 1) {
    if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
    const method = view.getUint16(cdOffset + 10, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);
    const name = zipBuffer.subarray(cdOffset + 46, cdOffset + 46 + nameLen).toString("utf8");
    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (!name.toLowerCase().endsWith(".csv")) continue;
    if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;
    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const slice = zipBuffer.subarray(dataStart, dataStart + compSize);

    const content =
      method === 0
        ? slice.toString("utf8")
        : method === 8
          ? zlib.inflateRawSync(slice).toString("utf8")
          : null;
    if (content !== null) {
      files[path.basename(name)] = parseCsv(content);
    }
  }
  return files;
}

export function normalizeRows(rows) {
  return rows.map((row) => {
    const keys = Object.keys(row);
    const labelKey =
      keys.find((k) => /query|top queries|page|top pages|country|device|date/i.test(k)) ?? keys[0];
    const clicksKey = keys.find((k) => /^clicks$/i.test(k));
    const imprKey = keys.find((k) => /^impressions$/i.test(k));
    const ctrKey = keys.find((k) => /^ctr$/i.test(k));
    const posKey = keys.find((k) => /^position$/i.test(k));

    return {
      key: row[labelKey] || "(unknown)",
      clicks: parseNumber(clicksKey ? row[clicksKey] : 0),
      impressions: parseNumber(imprKey ? row[imprKey] : 0),
      ctrPercent: parseNumber(ctrKey ? row[ctrKey] : 0),
      position: parseNumber(posKey ? row[posKey] : 0),
    };
  });
}

export function summarizeTable(rows, brandRegex = /image\s*reshaper|imagereshaper/i) {
  const normalized = normalizeRows(rows);
  let totalClicks = 0;
  let totalImpressions = 0;
  let brandedClicks = 0;
  let brandedImpressions = 0;

  for (const r of normalized) {
    totalClicks += r.clicks;
    totalImpressions += r.impressions;
    if (brandRegex.test(r.key)) {
      brandedClicks += r.clicks;
      brandedImpressions += r.impressions;
    }
  }

  return {
    rowCount: normalized.length,
    totalClicks,
    totalImpressions,
    brandedClicks,
    brandedImpressions,
    nonBrandedClicks: totalClicks - brandedClicks,
    nonBrandedImpressions: totalImpressions - brandedImpressions,
    rows: normalized,
  };
}

export function loadGscExport(filePath) {
  const resolved = path.resolve(filePath);
  const ext = path.extname(resolved).toLowerCase();
  if (ext === ".zip") {
    return extractZipCsvFiles(fs.readFileSync(resolved));
  }
  const csvName = path.basename(resolved);
  return { [csvName]: parseCsv(fs.readFileSync(resolved, "utf8")) };
}

export function compareGscDatasets(currentDataset, baselineDataset, brandRegex) {
  const report = { tables: {} };

  for (const [fileName, currentRows] of Object.entries(currentDataset)) {
    const currSummary = summarizeTable(currentRows, brandRegex);
    const matchingBase =
      baselineDataset?.[fileName] ??
      baselineDataset?.[
        Object.keys(baselineDataset || {}).find(
          (k) => k.toLowerCase() === fileName.toLowerCase(),
        )
      ];
    const baseSummary = matchingBase ? summarizeTable(matchingBase, brandRegex) : null;

    const baseMap = new Map((baseSummary?.rows || []).map((r) => [r.key, r]));
    const topDeltas = currSummary.rows.slice(0, 25).map((item) => {
      const prev = baseMap.get(item.key);
      return {
        key: item.key,
        clicks: item.clicks,
        impressions: item.impressions,
        position: item.position,
        clicksDelta: prev ? item.clicks - prev.clicks : item.clicks,
        impressionsDelta: prev ? item.impressions - prev.impressions : item.impressions,
        positionDelta: prev ? Number((item.position - prev.position).toFixed(2)) : null,
      };
    });

    report.tables[fileName] = {
      current: {
        rowCount: currSummary.rowCount,
        totalClicks: currSummary.totalClicks,
        totalImpressions: currSummary.totalImpressions,
        brandedClicks: currSummary.brandedClicks,
        nonBrandedClicks: currSummary.nonBrandedClicks,
        nonBrandedImpressions: currSummary.nonBrandedImpressions,
      },
      baseline: baseSummary
        ? {
            rowCount: baseSummary.rowCount,
            totalClicks: baseSummary.totalClicks,
            totalImpressions: baseSummary.totalImpressions,
            brandedClicks: baseSummary.brandedClicks,
            nonBrandedClicks: baseSummary.nonBrandedClicks,
            nonBrandedImpressions: baseSummary.nonBrandedImpressions,
          }
        : null,
      deltas: baseSummary
        ? {
            clicksDelta: currSummary.totalClicks - baseSummary.totalClicks,
            impressionsDelta: currSummary.totalImpressions - baseSummary.totalImpressions,
            nonBrandedClicksDelta:
              currSummary.nonBrandedClicks - baseSummary.nonBrandedClicks,
            nonBrandedImpressionsDelta:
              currSummary.nonBrandedImpressions - baseSummary.nonBrandedImpressions,
          }
        : null,
      topItems: topDeltas,
    };
  }

  return report;
}
