import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DimensionInputs } from "@/components/DimensionInputs";
import { clampDimension } from "@/lib/resizeUtils";
function ControlledDimensions() {
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  return (
    <DimensionInputs
      width={width}
      height={height}
      lockAspect={false}
      onWidthChange={(v) => setWidth(clampDimension(v))}
      onHeightChange={(v) => setHeight(clampDimension(v))}
      onLockChange={() => {}}
    />
  );
}
afterEach(cleanup);

describe("dimension typing", () => {
  it("preserves a multi-digit width while typing, even when the first digit is below the minimum", async () => {
    const user = userEvent.setup();
    render(<ControlledDimensions />);
    const width = screen.getByRole("spinbutton", { name: "Width" });
    await user.clear(width);
    await user.type(width, "400");
    await user.tab();
    expect(width).toHaveValue(400);
  });
  it("commits the supported minimum after an incomplete small value loses focus", async () => {
    const user = userEvent.setup();
    render(<ControlledDimensions />);
    const height = screen.getByRole("spinbutton", { name: "Height" });
    await user.clear(height);
    await user.type(height, "4");
    expect(height).toHaveValue(4);
    await user.tab();
    expect(height).toHaveValue(16);
  });
});
