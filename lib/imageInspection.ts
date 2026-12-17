import { AppError } from "@/lib/errors";
import { type ImageFormat } from "@/lib/formatUtils";
import { assertImageDimensions } from "@/lib/imageDimensions";
import { detectBlobFormat } from "@/lib/imageValidation";
import { logError } from "@/lib/logger";

export type DecodedImage = {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, dx?: number, dy?: number) => void;
  drawRect: (
    ctx: CanvasRenderingContext2D,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ) => void;
  close: () => void;
};

function waitForImage(image: HTMLImageElement, objectUrl: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      image.onload = null;
      image.onerror = null;
    };

    image.onload = () => {
      cleanup();
      resolve();
    };
    image.onerror = () => {
      cleanup();
      URL.revokeObjectURL(objectUrl);
      reject(new AppError("corrupt_image"));
    };

    image.src = objectUrl;
  });
}

async function decodeWithElement(file: Blob): Promise<DecodedImage> {
  const objectUrl = URL.createObjectURL(file);
  const image = new Image();
  image.decoding = "async";

  try {
    await waitForImage(image, objectUrl);
    if (typeof image.decode === "function") {
      await image.decode();
    }
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    if (error instanceof AppError) throw error;
    throw new AppError("corrupt_image");
  }

  try {
    assertImageDimensions(image.naturalWidth, image.naturalHeight);
  } catch (error) {
    image.src = "";
    URL.revokeObjectURL(objectUrl);
    throw error;
  }

  return {
    width: image.naturalWidth,
    height: image.naturalHeight,
    draw: (ctx, dx = 0, dy = 0) => {
      ctx.drawImage(image, dx, dy);
    },
    drawRect: (ctx, sx, sy, sw, sh, dx, dy, dw, dh) => {
      ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
    },
    close: () => {
      image.src = "";
      URL.revokeObjectURL(objectUrl);
    },
  };
}

export async function decodeImage(file: Blob, signal?: AbortSignal): Promise<DecodedImage> {
  if (signal?.aborted) {
    throw new AppError("cancelled");
  }

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (signal?.aborted) {
        bitmap.close();
        throw new AppError("cancelled");
      }
      try {
        assertImageDimensions(bitmap.width, bitmap.height);
      } catch (error) {
        bitmap.close();
        throw error;
      }
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, dx = 0, dy = 0) => {
          ctx.drawImage(bitmap, dx, dy);
        },
        drawRect: (ctx, sx, sy, sw, sh, dx, dy, dw, dh) => {
          ctx.drawImage(bitmap, sx, sy, sw, sh, dx, dy, dw, dh);
        },
        close: () => bitmap.close(),
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logError("createImageBitmap failed, falling back to Image", error);
    }
  }

  const decoded = await decodeWithElement(file);
  if (signal?.aborted) {
    decoded.close();
    throw new AppError("cancelled");
  }
  return decoded;
}

export async function inspectImageFile(file: File): Promise<{ width: number; height: number }> {
  const decoded = await decodeImage(file);
  const { width, height } = decoded;
  decoded.close();
  return { width, height };
}

export type EncodedOutputInspection = {
  format: ImageFormat | null;
  width: number;
  height: number;
  byteLength: number;
  hasTransparency: boolean;
};

/**
 * Independently verifies signature bytes, decoded dimensions, and alpha pixels
 * on a generated output Blob without trusting requested export options.
 */
export async function inspectEncodedBlob(blob: Blob): Promise<EncodedOutputInspection> {
  const format = await detectBlobFormat(blob).catch(() => null);
  const decoded = await decodeImage(blob);
  const canvas = document.createElement("canvas");
  canvas.width = decoded.width;
  canvas.height = decoded.height;
  let hasTransparency = false;

  try {
    if (format !== "jpeg") {
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (context) {
        decoded.draw(context, 0, 0);
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 255) {
            hasTransparency = true;
            break;
          }
        }
      }
    }
    return {
      format,
      width: decoded.width,
      height: decoded.height,
      byteLength: blob.size,
      hasTransparency,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    decoded.close();
  }
}
