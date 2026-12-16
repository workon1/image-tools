import { env } from "@/config/env";

/**
 * Feature flags for monetization and instrumentation.
 * Verification and serving are separate. Consent must be configured before third-party tags.
 */
export const features = {
  analytics: {
    enabled: env.analyticsEnabled && env.consentConfigured && Boolean(env.cmpScriptUrl),
    provider: env.analyticsProvider,
    measurementId: env.gaMeasurementId,
  },
  ads: {
    verificationEnabled: env.adsenseVerificationEnabled && Boolean(env.adsenseClientId),
    approved: env.adsApproved,
    servingRequested: env.adsEnabled,
    consentReady: env.consentConfigured && Boolean(env.cmpScriptUrl),
    enabled:
      env.adsEnabled && env.adsApproved && env.consentConfigured && Boolean(env.cmpScriptUrl),
    provider: env.adsenseClientId ? "adsense" : "none",
    clientId: env.adsenseClientId,
    inlineSlotId: env.adsenseInlineSlot,
  },
  premium: {
    enabled: env.premiumEnabled,
  },
  api: {
    enabled: env.apiEnabled,
  },
  affiliate: {
    enabled: env.affiliateEnabled,
  },
} as const;
