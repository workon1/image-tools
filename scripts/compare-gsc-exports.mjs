#!/usr/bin/env node
import { compareGscDatasets, loadGscExport } from "./gsc-compare-lib.mjs";

function argValue(flag) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && idx + 1 < process.argv.length ? process.argv[idx + 1] : null;
}

const currentPath = argValue("--current");
const baselinePath = argValue("--baseline");

if (!currentPath) {
  console.error("Usage: node scripts/compare-gsc-exports.mjs --current <export.csv|zip> [--baseline <prev.csv|zip>]");
  process.exit(1);
}

const current = loadGscExport(currentPath);
const baseline = baselinePath ? loadGscExport(baselinePath) : null;
const comparison = compareGscDatasets(current, baseline);

console.log(JSON.stringify(comparison, null, 2));
