import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResultSummary } from "@/components/ResultSummary";
import { ImageCompressorTool } from "@/tools/imageCompressor/ImageCompressorTool";
import * as compression from "@/lib/imageCompression";

vi.mock("@/lib/imageInspection", () => ({
  inspectImageFile: vi.fn(async () => ({ width: 800, height: 600 })),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function makePngFile(name = "sample.png") {
  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
  return new File([pngBytes], name, { type: "image/png" });
}

describe("Compress PNG defaults and explicit lossy conversion disclosures", () => {
  it("preserves PNG as the default output format when a PNG is uploaded", async () => {
    const spy = vi.spyOn(compression, "compressToMaxBytes").mockResolvedValue({
      blob: new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], { type: "image/png" }),
      mimeType: "image/png",
      format: "png",
      width: 656,
      height: 492,
      byteLength: 4,
    });

    render(<ImageCompressorTool toolId="compress-png" lockedInput="png" />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [makePngFile()] } });

    await waitFor(() => {
      const pngRadio = screen.getByRole("radio", { name: "PNG" }) as HTMLInputElement;
      expect(pngRadio.checked).toBe(true);
    });

    expect(screen.getByText(/PNG output preserves transparency/i)).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: /Compress Image/i }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith(
        expect.any(File),
        expect.objectContaining({
          outputFormat: "png",
          sourceFormat: "png",
        }),
      );
    });
    expect(screen.getByText(/spatial resolution reduced; not pixel-identical/i)).toBeTruthy();
  });

  it("explicitly warns when encoded output is larger than the original file", () => {
    render(
      <ResultSummary
        originalBytes={10_000}
        convertedBytes={14_500}
        outputFormat="png"
        width={800}
        height={600}
        targetBytes={9_000}
      />,
    );
    expect(screen.getByText(/Larger than original — output grew by 45%/i)).toBeTruthy();
  });

  it("requires explicit selection and shows transparency/lossy warnings when switching PNG to JPG", async () => {
    render(<ImageCompressorTool toolId="compress-png" lockedInput="png" />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [makePngFile("transparent.png")] } });

    const user = userEvent.setup();
    const jpgRadio = await screen.findByRole("radio", { name: "JPG" });
    expect((jpgRadio as HTMLInputElement).checked).toBe(false);

    await user.click(jpgRadio);

    expect(
      screen.getByText(/Converting PNG to JPG uses lossy encoding and removes transparency/i),
    ).toBeTruthy();
    expect(screen.getByLabelText(/JPG background for transparent areas/i)).toBeTruthy();
  });
});
