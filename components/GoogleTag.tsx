import Script from "next/script";
import { features } from "@/config/features";

/**
 * Single Google tag for the whole site. Storage defaults are denied. The configured CMP must update Consent Mode after a choice.
 */
export function GoogleTag() {
  const id = features.analytics.measurementId;
  if (!features.analytics.enabled || features.analytics.provider !== "ga4" || !id) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <script
        id="google-gtag"
        dangerouslySetInnerHTML={{
          __html: `gtag('js', new Date());gtag('config', ${JSON.stringify(id)}, {send_page_view:false, page_location:location.origin+location.pathname, page_referrer:document.referrer ? new URL(document.referrer).origin : ''});`,
        }}
      />
    </>
  );
}
