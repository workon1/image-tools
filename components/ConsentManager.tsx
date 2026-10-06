import Script from "next/script";
import { env } from "@/config/env";
/** Paste the exact published Google CMP script URL; no guessed publisher URL. */
export function ConsentManager() {
  if (!env.consentConfigured || !env.cmpScriptUrl) return null;
  return <Script id="consent-manager" src={env.cmpScriptUrl} strategy="afterInteractive" />;
}
