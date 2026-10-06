/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node test runner */
// Usage: PLAYWRIGHT_MODULE=/path/to/playwright node scripts/measure-images.cjs
// Browser dependency is test-only; it is not shipped to site visitors.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { build } = require("esbuild");
const fs = require("node:fs");
(async () => {
  const bundle = await build({
    entryPoints: ["scripts/browser-fixtures.ts"],
    bundle: true,
    write: false,
    format: "iife",
    globalName: "examples",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const { assets, results, checks } = await page.evaluate(() => examples.runExamples());
    fs.mkdirSync("public/examples", { recursive: true });
    for (const [name, data] of Object.entries(assets))
      fs.writeFileSync(`public/examples/${name}`, Buffer.from(data, "base64"));
    fs.writeFileSync(
      "content/exampleResults.json",
      JSON.stringify(
        {
          measuredOn: new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
          browser: await browser.version(),
          method:
            "Synthetic 1200×800 Canvas fixtures; browser Canvas encoders; 80% quality except PNG and target search. Not a photo benchmark.",
          results,
          checks,
        },
        null,
        2,
      ) + "\n",
    );
    console.log(JSON.stringify({ results, checks }, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
