import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { resolveCmpUrl } from "@/config/env";
import { consentModeSnippet } from "@/lib/consentRegions";
import { sanitizePayload } from "@/lib/analytics";
import { AdSlot } from "@/components/AdSlot";
vi.mock("@/config/features", () => ({
  features: {
    ads: {
      verificationEnabled: true,
      approved: false,
      servingRequested: false,
      consentReady: false,
      enabled: false,
      provider: "adsense",
      inlineSlotId: "real-slot",
      clientId: "ca-pub-test",
    },
    analytics: { enabled: false, provider: "none" },
  },
}));
describe("privacy and ad gates", () => {
  it("keeps ownership verification separate from ad serving", async () => {
    const { features } = await import("@/config/features");
    expect(features.ads.verificationEnabled).toBe(true);
    expect(features.ads.clientId).toBe("ca-pub-test");
    expect(features.ads.enabled).toBe(false);
  });
  it("does not render an ad or load an ad script when disabled", () => {
    render(<AdSlot slot="inline" />);
    expect(screen.queryByLabelText("Advertisement")).toBeNull();
    expect(document.querySelector('script[src*="adsbygoogle"]')).toBeNull();
  });
  it("starts with denied storage everywhere", () => {
    const snippet = consentModeSnippet();
    expect(snippet).not.toContain("granted");
    expect(snippet).not.toContain("region:");
    expect(snippet).toContain("analytics_storage:'denied'");
  });
  it("only permits the configured Google CMP host", () => {
    expect(resolveCmpUrl("https://fundingchoicesmessages.google.com/i/test")).toContain(
      "fundingchoices",
    );
    expect(resolveCmpUrl("javascript:alert(1)")).toBe("");
    expect(resolveCmpUrl("https://evil.test/cmp")).toBe("");
  });
  it("rejects arbitrary image details even under innocent keys", () => {
    expect(
      sanitizePayload({
        comment: "private file",
        tool: "secret.jpg",
        route: "/unknown?email=a",
        format: "image-secret",
        width: 1200,
        output_format: "png",
      }),
    ).toEqual({ output_format: "png" });
  });
});
