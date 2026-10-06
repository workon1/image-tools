import Script from "next/script";
import { features } from "@/config/features";
/** Loaded only by an eligible editorial ad placement, never for verification. */
export function AdSenseScript() {
  if (!features.ads.enabled || !features.ads.inlineSlotId) return null;
  return (
    <Script
      id="adsense-script"
      async
      crossOrigin="anonymous"
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${features.ads.clientId}`}
    />
  );
}
