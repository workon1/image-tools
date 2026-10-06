"use client";

import { useState } from "react";
import { MIN_OUTPUT_DIMENSION, MAX_IMAGE_DIMENSION } from "@/lib/constants";

type DimensionInputsProps = {
  width: number;
  height: number;
  lockAspect: boolean;
  disabled?: boolean;
  onWidthChange: (value: number) => void;
  onHeightChange: (value: number) => void;
  onLockChange: (locked: boolean) => void;
};

export function DimensionInputs({
  width,
  height,
  lockAspect,
  disabled,
  onWidthChange,
  onHeightChange,
  onLockChange,
}: DimensionInputsProps) {
  const [widthDraft, setWidthDraft] = useState<string | null>(null);
  const [heightDraft, setHeightDraft] = useState<string | null>(null);
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr]">
      <label className="block">
        <span className="text-sm font-medium text-ink">Width</span>
        <input
          type="number"
          min={MIN_OUTPUT_DIMENSION}
          max={MAX_IMAGE_DIMENSION}
          value={widthDraft ?? width}
          disabled={disabled}
          onChange={(event) => {
            setWidthDraft(event.target.value);
            onWidthChange(Number(event.target.value));
          }}
          onBlur={() => setWidthDraft(null)}
          className="mt-1 min-h-11 w-full rounded-2xl border border-line bg-paper px-3 py-2 text-ink"
        />
      </label>
      <label className="flex items-end gap-2 pb-2 text-sm text-muted">
        <input
          type="checkbox"
          checked={lockAspect}
          disabled={disabled}
          onChange={(event) => onLockChange(event.target.checked)}
        />
        Lock ratio
      </label>
      <label className="block">
        <span className="text-sm font-medium text-ink">Height</span>
        <input
          type="number"
          min={MIN_OUTPUT_DIMENSION}
          max={MAX_IMAGE_DIMENSION}
          value={heightDraft ?? height}
          disabled={disabled}
          onChange={(event) => {
            setHeightDraft(event.target.value);
            onHeightChange(Number(event.target.value));
          }}
          onBlur={() => setHeightDraft(null)}
          className="mt-1 min-h-11 w-full rounded-2xl border border-line bg-paper px-3 py-2 text-ink"
        />
      </label>
    </div>
  );
}
