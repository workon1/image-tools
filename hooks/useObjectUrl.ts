"use client";
import { useEffect, useState } from "react";
export function useObjectUrl(source: Blob | File | null): string | null {
  const [state, setState] = useState<{ source: Blob; url: string } | null>(null);
  useEffect(() => {
    if (!source) {
      // Release the last Blob reference after a reset, as well as its URL.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState(null);
      return;
    }
    const url = URL.createObjectURL(source);
    // URL ownership belongs to this effect, including Strict Mode re-mounts.
    setState({ source, url });
    return () => URL.revokeObjectURL(url);
  }, [source]);
  return state?.source === source ? state.url : null;
}
