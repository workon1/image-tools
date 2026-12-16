import fs from "node:fs";
import path from "node:path";

const sourceDir = path.resolve("out");
const previewDir = path.resolve("out-preview");

if (!fs.existsSync(sourceDir)) {
  throw new Error("Missing ./out static export directory. Run npm run build first.");
}

fs.rmSync(previewDir, { recursive: true, force: true });
fs.cpSync(sourceDir, previewDir, { recursive: true });

// Ensure the temporary *.workers.dev preview cannot compete with https://imagereshaper.com in search engines.
const headersPath = path.join(previewDir, "_headers");
const existingHeaders = fs.existsSync(headersPath) ? fs.readFileSync(headersPath, "utf8") : "";
const previewRule = "\n/*\n  X-Robots-Tag: noindex, nofollow\n";
fs.writeFileSync(headersPath, `${existingHeaders.trimEnd()}\n${previewRule}`);

console.log("Prepared ./out-preview with X-Robots-Tag: noindex, nofollow");
