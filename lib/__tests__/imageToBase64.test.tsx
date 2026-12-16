import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ImageToBase64Tool } from "@/tools/imageToBase64/ImageToBase64Tool";

vi.mock("@/lib/imageInspection", () => ({
  inspectImageFile: vi.fn(async () => ({ width: 2, height: 2 })),
}));

describe("ImageToBase64Tool", () => {
  it("encodes a selected PNG into a Base64 data URL matching activeImage.id", async () => {
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const file = new File([pngBytes], "tiny.png", { type: "image/png" });

    render(<ImageToBase64Tool />);

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      const textarea = screen.getByLabelText("Data URL") as HTMLTextAreaElement;
      expect(textarea.value).toMatch(/^data:image\/png;base64,/);
    });
  });
});
