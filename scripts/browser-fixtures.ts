import { renderImage } from "../lib/imageRender";
import { compressToMaxBytes } from "../lib/imageCompression";
import { validateImageFile } from "../lib/imageValidation";

async function base64(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.readAsDataURL(blob);
  });
}
export async function runExamples() {
  const samples: Record<string, File> = {};
  for (const kind of ["texture", "graphic", "transparent"]) {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 800;
    const x = c.getContext("2d")!;
    if (kind === "texture") {
      // Deterministic synthetic detail, not a photograph or a camera benchmark.
      const pixels = x.createImageData(c.width, c.height);
      let seed = 42;
      for (let i = 0; i < pixels.data.length; i += 4) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const noise = seed >>> 24;
        pixels.data[i] = 30 + noise * 0.65;
        pixels.data[i + 1] = 80 + noise * 0.55;
        pixels.data[i + 2] = 100 + noise * 0.5;
        pixels.data[i + 3] = 255;
      }
      x.putImageData(pixels, 0, 0);
    } else {
      if (kind === "graphic") {
        x.fillStyle = "#f4f2ed";
        x.fillRect(0, 0, 1200, 800);
      }
      x.fillStyle = "#0f766e";
      x.fillRect(180, 180, 840, 440);
      x.fillStyle = "#fff";
      x.font = "bold 80px sans-serif";
      x.fillText("Image Reshaper", 270, 420);
    }
    const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/png"));
    samples[kind] = new File([blob], `${kind}.png`, { type: "image/png" });
    c.width = 0;
    c.height = 0;
  }
  const assets: Record<string, string> = {};
  const results: Array<Record<string, unknown>> = [];
  for (const [name, file] of Object.entries(samples)) {
    assets[`${name}.png`] = await base64(file);
    for (const format of ["jpeg", "png", "webp"] as const) {
      const result = await renderImage(file, { outputFormat: format, quality: 80 });
      const output = `${name}-80.${format === "jpeg" ? "jpg" : format}`;
      assets[output] = await base64(result.blob);
      const decoded = await createImageBitmap(result.blob);
      if (decoded.width !== 1200 || decoded.height !== 800) throw Error("Bad dimensions");
      decoded.close();
      results.push({
        sample: name,
        inputBytes: file.size,
        output,
        outputBytes: result.byteLength,
        format,
        width: result.width,
        height: result.height,
        quality: format === "png" ? null : 80,
      });
    }
  }
  const jpg = await renderImage(samples.texture, { outputFormat: "jpeg", quality: 95 });
  const jpgFile = new File([jpg.blob], "texture.jpg", { type: "image/jpeg" });
  assets["texture-original.jpg"] = await base64(jpgFile);
  for (const quality of [90, 75, 50, 25]) {
    const result = await renderImage(jpgFile, { outputFormat: "jpeg", quality });
    const output = `texture-q${quality}.jpg`;
    assets[output] = await base64(result.blob);
    results.push({
      sample: "jpg-quality",
      inputFormat: "jpeg",
      inputBytes: jpgFile.size,
      output,
      outputBytes: result.byteLength,
      format: "jpeg",
      width: result.width,
      height: result.height,
      quality,
    });
  }
  const resizedHalf = await renderImage(jpgFile, {
    outputFormat: "jpeg",
    quality: 80,
    targetWidth: 600,
    targetHeight: 400,
  });
  assets["texture-600x400-q80.jpg"] = await base64(resizedHalf.blob);
  results.push({
    sample: "resize-vs-compress",
    inputFormat: "jpeg",
    inputBytes: jpgFile.size,
    output: "texture-600x400-q80.jpg",
    outputBytes: resizedHalf.byteLength,
    format: "jpeg",
    width: resizedHalf.width,
    height: resizedHalf.height,
    quality: 80,
  });
  for (const target of [100000, 200000]) {
    const result = await compressToMaxBytes(jpgFile, {
      maxBytes: target,
      outputFormat: "jpeg",
      width: 1200,
      height: 800,
      sourceFormat: "jpeg",
    });
    if (result.byteLength > target) throw Error("Over target");
    const output = `texture-${target / 1000}kb.jpg`;
    assets[output] = await base64(result.blob);
    results.push({
      sample: "target-size",
      inputBytes: jpgFile.size,
      output,
      outputBytes: result.byteLength,
      target,
      quality: result.quality,
      width: result.width,
      height: result.height,
    });
  }
  let impossible = false;
  try {
    await compressToMaxBytes(jpgFile, {
      maxBytes: 1,
      outputFormat: "jpeg",
      width: 1200,
      height: 800,
    });
  } catch {
    impossible = true;
  }
  if (!impossible) throw Error("Impossible cap accepted");
  for (const mode of ["fit", "crop", "stretch"] as const) {
    const result = await renderImage(samples.graphic, {
      outputFormat: "png",
      targetWidth: 400,
      targetHeight: 400,
      resizeMode: mode,
    });
    if (result.width !== 400 || result.height !== 400) throw Error("Exact resize failed");
    const output = `resize-${mode}.png`;
    assets[output] = await base64(result.blob);
    results.push({
      sample: "resize-modes",
      inputFormat: "png",
      inputBytes: samples.graphic.size,
      output,
      outputBytes: result.byteLength,
      format: "png",
      width: result.width,
      height: result.height,
      quality: null,
    });
  }
  const blue = await renderImage(samples.transparent, {
    outputFormat: "jpeg",
    background: "#0000ff",
  });
  const bitmap = await createImageBitmap(blue.blob);
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const x = c.getContext("2d")!;
  x.drawImage(bitmap, 0, 0);
  const pixel = x.getImageData(0, 0, 1, 1).data;
  bitmap.close();
  if (pixel[2] < 240 || pixel[0] > 15) throw Error("JPG background failed");
  assets["transparent-blue.jpg"] = await base64(blue.blob);
  const rotated = await renderImage(samples.graphic, { outputFormat: "png", rotate: 90 });
  if (rotated.width !== 800 || rotated.height !== 1200) throw Error("Rotation failed");
  let invalid = false;
  try {
    await validateImageFile(new File(["not an image"], "renamed.jpg", { type: "image/jpeg" }));
  } catch {
    invalid = true;
  }
  if (!invalid) throw Error("Invalid accepted");
  let oversized = false;
  try {
    await validateImageFile(
      new File([new Uint8Array(21 * 1024 * 1024)], "big.png", { type: "image/png" }),
    );
  } catch {
    oversized = true;
  }
  if (!oversized) throw Error("Oversized accepted");
  // A real EXIF orientation tag is interpreted by the browser and not copied by Canvas.
  const jpegBytes = new Uint8Array(await jpgFile.arrayBuffer());
  const exif = new Uint8Array([
    0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0, 73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 18, 1, 3, 0, 1, 0,
    0, 0, 6, 0, 0, 0, 0, 0, 0, 0,
  ]);
  const orientedFile = new File(
    [jpegBytes.slice(0, 2), exif, jpegBytes.slice(2)],
    "orientation.jpg",
    { type: "image/jpeg" },
  );
  const oriented = await renderImage(orientedFile, { outputFormat: "jpeg", quality: 92 });
  if (oriented.width !== 800 || oriented.height !== 1200) throw Error("EXIF orientation failed");
  const outputHeader = new TextDecoder().decode(await oriented.blob.slice(0, 256).arrayBuffer());
  if (outputHeader.includes("Exif")) throw Error("EXIF was retained");
  assets["orientation-cleaned.jpg"] = await base64(oriented.blob);
  results.push({
    sample: "metadata-removal",
    inputFormat: "jpeg",
    inputBytes: orientedFile.size,
    output: "orientation-cleaned.jpg",
    outputBytes: oriented.byteLength,
    format: "jpeg",
    width: oriented.width,
    height: oriented.height,
    quality: 92,
  });
  const padded = new File(
    [jpegBytes, new Uint8Array(20 * 1024 * 1024 - jpegBytes.length)],
    "20mb.jpg",
    { type: "image/jpeg" },
  );
  await validateImageFile(padded);
  const paddedResult = await compressToMaxBytes(padded, {
    maxBytes: 100000,
    outputFormat: "jpeg",
    width: 1200,
    height: 800,
    sourceFormat: "jpeg",
  });
  if (paddedResult.byteLength > 100000) throw Error("20 MiB file did not compress");
  const hugeCanvas = document.createElement("canvas");
  hugeCanvas.width = 9000;
  hugeCanvas.height = 1;
  const hugeBlob = await new Promise<Blob>((resolve) =>
    hugeCanvas.toBlob((blob) => resolve(blob!), "image/png"),
  );
  hugeCanvas.width = 0;
  hugeCanvas.height = 0;
  let excessiveDimensions = false;
  try {
    await renderImage(new File([hugeBlob], "wide.png", { type: "image/png" }), {
      outputFormat: "png",
    });
  } catch (error) {
    excessiveDimensions =
      error instanceof Error && "code" in error && error.code === "dimensions_too_large";
  }
  if (!excessiveDimensions) throw Error("Excessive dimensions were accepted");
  return {
    assets,
    results,
    checks: {
      impossible,
      invalid,
      oversized,
      transparency: true,
      exactResize: true,
      rotation: true,
      exifOrientation: true,
      exifRemoved: true,
      padded20MiB: true,
      excessiveDimensions,
    },
  };
}
