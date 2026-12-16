/* eslint-disable @typescript-eslint/no-require-imports -- standalone browser test runner */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const base = process.env.TEST_BASE_URL || "http://localhost:3100";
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const report = {
    routes: [],
    checks: [],
    browser: await browser.version(),
    date: new Date().toISOString().slice(0, 10),
  };
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      acceptDownloads: true,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const external = [];
    page.on("request", (r) => {
      if (!r.url().startsWith(base) && !r.url().startsWith("blob:") && !r.url().startsWith("data:"))
        external.push(r.url());
    });
    const xml = await (await context.request.get(base + "/sitemap.xml")).text();
    const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    const titles = new Set(),
      descriptions = new Set();
    for (const path of paths) {
      const r = await context.request.get(base + path);
      assert.equal(r.status(), 200, path);
      const html = await r.text();
      const parsed = await page.evaluate((html) => {
        const d = new DOMParser().parseFromString(html, "text/html");
        return {
          title: d.title,
          description: d.querySelector('meta[name="description"]')?.content,
          canonical: d.querySelector('link[rel="canonical"]')?.href,
          h1: d.querySelectorAll("h1").length,
          og: d.querySelector('meta[property="og:url"]')?.content,
          robots: d.querySelector('meta[name="robots"]')?.content,
          json: [...d.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
            JSON.parse(s.textContent),
          ),
        };
      }, html);
      assert.equal(parsed.h1, 1, path);
      const expectedCanonical = "https://imagereshaper.com" + (path === "/" ? "" : path);
      assert.equal(parsed.canonical.replace(/\/$/, ""), expectedCanonical, path);
      assert.equal(parsed.og.replace(/\/$/, ""), expectedCanonical, path);
      assert(!parsed.robots?.includes("noindex"), path);
      assert(!titles.has(parsed.title), "duplicate title " + path);
      assert(
        parsed.description && !descriptions.has(parsed.description),
        "duplicate description " + path,
      );
      titles.add(parsed.title);
      descriptions.add(parsed.description);
      assert(!html.includes('id="adsense-script"'), "ad script on disabled site " + path);
      report.routes.push({ path, status: r.status(), title: parsed.title });
    }
    const missing = await context.request.get(base + "/this-page-does-not-exist");
    assert.equal(missing.status(), 404);
    const missingHtml = await missing.text();
    assert(missingHtml.includes("noindex"));
    assert(!missingHtml.includes('rel="canonical"'), "404 must not emit a homepage canonical");
    const missingGuide = await context.request.get(base + "/guides/not-a-real-guide");
    assert.equal(missingGuide.status(), 404);
    assert((await missingGuide.text()).includes("noindex"));
    const responseHeaders = (await context.request.get(base)).headers();
    assert.equal(responseHeaders["x-content-type-options"], "nosniff");
    assert.equal(responseHeaders["x-frame-options"], "DENY");
    assert(responseHeaders["content-security-policy"].includes("worker-src"));
    assert(responseHeaders["strict-transport-security"]);
    assert(responseHeaders["referrer-policy"]);
    assert(responseHeaders["permissions-policy"]);
    const alias = await context.request.get(base + "/resize-image", { maxRedirects: 0 });
    assert.equal(alias.status(), 301);
    const robots = await (await context.request.get(base + "/robots.txt")).text();
    assert(robots.includes("https://imagereshaper.com/sitemap.xml"));
    const ads = await (await context.request.get(base + "/ads.txt")).text();
    assert.equal(ads.trim(), "google.com, pub-1666138461833732, DIRECT, f08c47fec0942fa0");
    report.checks.push(
      "All sitemap pages: 200, one H1, unique title/description, canonical, OG, parseable JSON-LD; 404 noindex; alias301; robots and ads.txt",
    );
    await page.goto(base, { waitUntil: "networkidle" });
    const primary = page.getByRole("navigation", { name: "Primary", exact: true });
    assert(
      !(await primary.getByRole("link", { name: "Available tools", exact: true }).isVisible()),
      "Desktop CTA must stay hidden on mobile",
    );
    const uploadBounds = await page.getByText("Choose images", { exact: true }).boundingBox();
    assert(
      uploadBounds && uploadBounds.y + uploadBounds.height <= 844,
      "Homepage upload action should fit in the mobile viewport",
    );
    await page.getByRole("button", { name: "Open menu", exact: true }).click();
    await page.getByRole("link", { name: "Converter", exact: true }).first().click();
    await page.waitForURL(base + "/image-converter");
    await page.waitForLoadState("networkidle");
    await page.locator("input[type=file]").first().setInputFiles("public/examples/transparent.png");
    await page.getByRole("radio", { name: "JPG", exact: true }).check();
    await page.locator("input[type=color]").fill("#0000ff");
    await page.getByRole("button", { name: "Convert Image", exact: true }).click();
    const d = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download Image", exact: true }).click();
    const downloaded = await d;
    assert.equal(downloaded.suggestedFilename(), "transparent.jpg");
    await downloaded.saveAs("/tmp/imagereshaper-ui.jpg");
    assert(fs.statSync("/tmp/imagereshaper-ui.jpg").size > 0);
    assert.equal(
      fs.readFileSync("/tmp/imagereshaper-ui.jpg").subarray(0, 2).toString("hex"),
      "ffd8",
    );
    report.checks.push(
      "390px mobile converter: menu, file selection, JPG background choice, result and real .jpg download",
    );
    await page.screenshot({ path: "/tmp/imagereshaper-mobile-conversion.png", fullPage: true });
    await page.goto(base + "/image-resizer", { waitUntil: "networkidle" });
    await page.locator("input[type=file]").first().setInputFiles("public/examples/graphic.png");
    await page.getByRole("checkbox", { name: "Lock ratio" }).uncheck();
    const widthInput = page.getByRole("spinbutton", { name: "Width", exact: true });
    await widthInput.click();
    await widthInput.press("ControlOrMeta+A");
    await widthInput.pressSequentially("400");
    assert.equal(
      await widthInput.inputValue(),
      "400",
      "Typing must not clamp the first digit and corrupt later digits",
    );
    await page.getByRole("spinbutton", { name: "Height", exact: true }).fill("400");
    await page.getByRole("button", { name: "Resize Image", exact: true }).click();
    await page.getByRole("button", { name: "Download Image", exact: true }).waitFor();
    assert(await page.getByText("400 × 400", { exact: true }).count());
    report.checks.push("Mobile exact 400×400 Fit resize and result");
    await page.goto(base + "/compress-to-100kb", { waitUntil: "networkidle" });
    await page
      .locator("input[type=file]")
      .first()
      .setInputFiles("public/examples/texture-original.jpg");
    await page.getByRole("button", { name: "Compress to 100 KB", exact: true }).click();
    await page.getByRole("button", { name: "Download Image", exact: true }).waitFor();
    assert(await page.getByText(/at or under the cap/).count());
    report.checks.push("Mobile 100,000-byte compression and output summary");
    await page.goto(base + "/image-converter", { waitUntil: "networkidle" });
    await page
      .locator("input[type=file]")
      .first()
      .setInputFiles({
        name: "fake.jpg",
        mimeType: "image/jpeg",
        buffer: Buffer.from("not an image"),
      });
    await page.getByText(/isn’t supported/).waitFor();
    await page
      .locator("input[type=file]")
      .first()
      .setInputFiles({
        name: "big.png",
        mimeType: "image/png",
        buffer: Buffer.alloc(21 * 1024 * 1024),
      });
    await page.getByText(/larger than 20 MB/).waitFor();
    report.checks.push("UI rejects renamed text and 21 MiB input");
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", "/image-resizer", "/guides/jpg-vs-png-vs-webp"]) {
        await page.goto(base + path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        );
        assert(!overflow, `${path} overflow ${width}`);
      }
    }
    report.checks.push(
      "No horizontal page overflow at 320/390/768/1440px on home, resizer and measured guide",
    );
    await page.screenshot({ path: "/tmp/imagereshaper-guide.png", fullPage: true });
    const nojs = await browser.newContext({ javaScriptEnabled: false });
    const plain = await nojs.newPage();
    await plain.goto(base + "/guides/compress-image-to-100kb");
    assert(await plain.getByText("Start with the exact limit", { exact: true }).count());
    assert(await plain.getByText("99,526 B", { exact: true }).count());
    await nojs.close();
    report.checks.push("Guide steps and measured results readable without JavaScript");
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    report.checks.push(
      "No browser JS errors and no third-party requests during tested flows with current disabled consent configuration",
    );
    fs.writeFileSync(
      process.env.TEST_REPORT_PATH || "docs/browser-validation.json",
      JSON.stringify(report, null, 2) + "\n",
    );
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
