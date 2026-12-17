import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ImageUploader } from "@/components/ImageUploader";

function mockMatchMedia(coarse: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === "(pointer: coarse)" ? coarse : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ImageUploader camera & format-specific input options", () => {
  it("uses native mobile file capture with image/* on coarse-pointer mobile devices", async () => {
    mockMatchMedia(true);
    render(<ImageUploader onFiles={vi.fn()} />);

    await waitFor(() => {
      const cameraInput = document.querySelector('input[capture="environment"]');
      expect(cameraInput).toBeTruthy();
      expect(cameraInput?.getAttribute("accept")).toBe("image/*");
    });
  });

  it("opens live webcam stream on desktop instead of falling back to the Files dialog", async () => {
    mockMatchMedia(false);
    const stopTrack = vi.fn();
    const fakeStream = { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream;
    const getUserMedia = vi.fn().mockResolvedValue(fakeStream);
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia },
    });

    const user = userEvent.setup();
    render(<ImageUploader onFiles={vi.fn()} />);

    // Desktop does not render a hidden file capture input pretending to be a camera.
    expect(document.querySelector('input[capture="environment"]')).toBeNull();

    const camBtn = screen.getByRole("button", { name: "Use camera" });
    await user.click(camBtn);

    expect(getUserMedia).toHaveBeenCalledWith({
      video: { facingMode: { ideal: "environment" } },
      audio: false,
    });
    expect(await screen.findByRole("button", { name: "Capture photo" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(stopTrack).toHaveBeenCalledTimes(1);
  });

  it("explains clearly when desktop camera permission is blocked instead of opening Files", async () => {
    mockMatchMedia(false);
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue(Object.assign(new Error("Denied"), { name: "NotAllowedError" })),
      },
    });

    const user = userEvent.setup();
    render(<ImageUploader onFiles={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Use camera" }));

    expect(await screen.findByText(/Camera permission was blocked/i)).toBeInTheDocument();
  });

  it("hides Use camera and narrows accept filter on PNG-locked and WebP-locked tools", () => {
    mockMatchMedia(false);
    const { rerender } = render(<ImageUploader onFiles={vi.fn()} acceptedFormat="png" />);
    expect(screen.queryByRole("button", { name: "Use camera" })).toBeNull();
    expect(document.querySelector('input[type="file"]')?.getAttribute("accept")).toBe("image/png,.png");

    rerender(<ImageUploader onFiles={vi.fn()} acceptedFormat="webp" />);
    expect(screen.queryByRole("button", { name: "Use camera" })).toBeNull();
    expect(document.querySelector('input[type="file"]')?.getAttribute("accept")).toBe("image/webp,.webp");
  });
});
