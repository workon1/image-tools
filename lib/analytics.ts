import { tools } from "@/tools/registry";
import { guides } from "@/content/guideManifest";
import { features } from "@/config/features";
import { isDev } from "@/lib/logger";

export type AnalyticsEventName =
  | "page_view"
  | "tool_loaded"
  | "tool_opened"
  | "image_selected"
  | "upload_started"
  | "conversion_started"
  | "processing_started"
  | "conversion_completed"
  | "processing_completed"
  | "conversion_failed"
  | "processing_failed"
  | "download_clicked"
  | "guide_to_tool_click";

export type AnalyticsPayload = Record<string, string | number | boolean>;

type AnalyticsProvider = {
  track(event: AnalyticsEventName, payload?: AnalyticsPayload): void;
};

const TOOL_IDS = new Set(tools.map((tool) => tool.id));
const GUIDE_IDS = new Set(guides.map((guide) => guide.slug));
const ROUTES = new Set([
  "/",
  "/tools",
  "/guides",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/licenses",
  "/do-not-sell",
  ...tools.map((tool) => tool.href),
  ...guides.map((guide) => `/guides/${guide.slug}`),
]);
const FORMATS = new Set(["jpeg", "png", "webp", "heic", "ico", "base64"]);
const REASONS = new Set([
  "unsupported_type",
  "file_too_large",
  "empty_file",
  "corrupt_image",
  "dimensions_too_large",
  "too_many_files",
  "conversion_failed",
  "format_unsupported_by_browser",
  "cancelled",
  "decode_failed",
]);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function sanitizePayload(payload?: AnalyticsPayload): AnalyticsPayload | undefined {
  if (!payload) return undefined;
  const next: AnalyticsPayload = {};
  for (const [key, value] of Object.entries(payload)) {
    if (key === "tool" && typeof value === "string" && TOOL_IDS.has(value)) next[key] = value;
    if (key === "guide" && typeof value === "string" && GUIDE_IDS.has(value)) next[key] = value;
    if (key === "route" && typeof value === "string" && ROUTES.has(value)) next[key] = value;
    if (key === "reason" && typeof value === "string" && REASONS.has(value)) next[key] = value;
    if (
      ["format", "input_format", "output_format"].includes(key) &&
      typeof value === "string" &&
      FORMATS.has(value)
    )
      next[key] = value;
  }
  return next;
}

class NoopProvider implements AnalyticsProvider {
  track(): void {}
}

class ConsoleProvider implements AnalyticsProvider {
  track(event: AnalyticsEventName, payload?: AnalyticsPayload): void {
    console.info("[analytics]", event, sanitizePayload(payload));
  }
}

class Ga4Provider implements AnalyticsProvider {
  track(event: AnalyticsEventName, payload?: AnalyticsPayload): void {
    if (typeof window === "undefined" || typeof window.gtag !== "function") return;
    const sanitized = sanitizePayload(payload) ?? {};
    if (event === "page_view") {
      const route = typeof sanitized.route === "string" ? sanitized.route : undefined;
      window.gtag("event", "page_view", route ? { page_path: route } : undefined);
      return;
    }
    window.gtag("event", event, sanitized);
  }
}

function createProvider(): AnalyticsProvider {
  if (!features.analytics.enabled) return new NoopProvider();
  if (features.analytics.provider === "console") return new ConsoleProvider();
  if (features.analytics.provider === "ga4" && features.analytics.measurementId) {
    return new Ga4Provider();
  }
  return new NoopProvider();
}

const EVENT_ALIASES: Partial<Record<AnalyticsEventName, AnalyticsEventName[]>> = {
  tool_loaded: ["tool_opened"],
  image_selected: ["upload_started"],
  conversion_started: ["processing_started"],
  conversion_completed: ["processing_completed"],
  conversion_failed: ["processing_failed"],
};

const provider = createProvider();

export function track(event: AnalyticsEventName, payload?: AnalyticsPayload): void {
  const sanitized = sanitizePayload(payload);
  if (event === "page_view" && !sanitized?.route) return;
  try {
    provider.track(EVENT_ALIASES[event]?.[0] ?? event, sanitized);
  } catch (error) {
    if (isDev()) {
      console.warn("[analytics] tracking failed", error);
    }
  }
}
