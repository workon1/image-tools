export const PRODUCTION_SITE_URL = "https://imagereshaper.com";

function readPublicEnv(value: string | undefined, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function readPublicFlag(raw: string | undefined, fallback = false): boolean {
  const value = readPublicEnv(raw).toLowerCase();
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  return fallback;
}

function isNonProductionHost(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".vercel.app") ||
      host.endsWith(".localhost")
    );
  } catch {
    return true;
  }
}

export function resolveSiteUrl(
  raw = readPublicEnv(process.env.NEXT_PUBLIC_SITE_URL),
  nodeEnv = process.env.NODE_ENV,
): string {
  const fallback = nodeEnv === "production" ? PRODUCTION_SITE_URL : "http://localhost:3000";
  const url = (raw || fallback).replace(/\/+$/, "");
  if (nodeEnv === "production" && isNonProductionHost(url)) {
    return PRODUCTION_SITE_URL;
  }
  return url;
}

export function resolveCmpUrl(raw?: string): string {
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && url.hostname === "fundingchoicesmessages.google.com"
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export const env = {
  siteUrl: resolveSiteUrl(),
  contactEmail: readPublicEnv(process.env.NEXT_PUBLIC_CONTACT_EMAIL) || "hello@imagereshaper.com",
  analyticsEnabled: readPublicFlag(process.env.NEXT_PUBLIC_ANALYTICS_ENABLED, false),
  analyticsProvider: readPublicEnv(process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER, "none"),
  gaMeasurementId: readPublicEnv(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
  cmpScriptUrl: resolveCmpUrl(process.env.NEXT_PUBLIC_CMP_SCRIPT_URL),
  consentConfigured: readPublicFlag(process.env.NEXT_PUBLIC_CONSENT_CONFIGURED, false),
  adsenseVerificationEnabled: readPublicFlag(
    process.env.NEXT_PUBLIC_ADSENSE_VERIFICATION_ENABLED,
    true,
  ),
  adsApproved: readPublicFlag(process.env.NEXT_PUBLIC_ADS_APPROVED, false),
  adsEnabled: readPublicFlag(process.env.NEXT_PUBLIC_ADS_ENABLED, false),
  adsenseClientId: readPublicEnv(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID),
  adsenseInlineSlot: readPublicEnv(process.env.NEXT_PUBLIC_ADSENSE_INLINE_SLOT),
  premiumEnabled: readPublicFlag(process.env.NEXT_PUBLIC_PREMIUM_ENABLED, false),
  apiEnabled: readPublicFlag(process.env.NEXT_PUBLIC_API_ENABLED, false),
  affiliateEnabled: readPublicFlag(process.env.NEXT_PUBLIC_AFFILIATE_ENABLED, false),
};
