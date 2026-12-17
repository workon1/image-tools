import { ToolPage } from "@/components/ToolPage";
import { ApplicationStudioTool } from "@/tools/applicationStudio/ApplicationStudioTool";
import { createPageMetadata } from "@/lib/seo";
import type { ContentSection } from "@/content/types";

export const metadata = createPageMetadata({
  title: "Application Photo and Signature Studio",
  description:
    "Prepare photograph and signature images to exact pixel dimensions and minimum/maximum KB limits in your browser. No uploads.",
  path: "/application-photo-studio",
});

const studioContent: ContentSection[] = [
  {
    heading: "Built for strict form rules without server uploads",
    paragraphs: [
      "Application portals commonly enforce three simultaneous checks: file format (usually JPG), exact or bounded pixel dimensions, and both a minimum and maximum file size in kilobytes. Standard compressors that silently shrink pixel width and height to satisfy a small KB limit can accidentally push your file below the portal's pixel requirement.",
      "This workspace keeps your entered width and height fixed while binary-searching encoder quality toward your minimum and maximum KB bounds. All decoding, resizing, signature paper cleanup, and encoding run locally in your browser with EXIF camera tags stripped on export.",
    ],
  },
  {
    heading: "Important limitations and live-capture notices",
    paragraphs: [
      "Several examination and identity portals (including SSC, UPSC, and NTA workflows) mandate real-time webcam or mobile camera capture for the live applicant photograph. A pre-prepared file cannot replace a mandatory live-capture step, and photographing a printed image can cause summary rejection.",
      "Do not apply pixel cleanup, filters, or cosmetic retouching to identity photographs where official authorities prohibit digital alteration. Verify every dimension, byte bound, and naming requirement against your current official portal notice before submitting.",
    ],
  },
];

export default function ApplicationPhotoStudioPage() {
  return (
    <ToolPage
      title="Application Photo and Signature Studio"
      description="Prepare a photograph or signature file to exact pixel dimensions and custom min/max KB limits in your browser. Files never leave your device."
      path="/application-photo-studio"
      toolId="application-photo-studio"
      content={studioContent}
      faq={[
        {
          question: "Why does this tool keep pixel dimensions fixed instead of shrinking them?",
          answer:
            "Application portals check exact or minimum pixel dimensions alongside a KB bracket. Silently shrinking pixels can fix a byte limit while breaking a dimension rule, so this studio searches quality first and reports clearly if your current browser encoder cannot reach the KB target at those dimensions.",
        },
        {
          question: "Can a prepared image replace a mandatory live webcam photo?",
          answer:
            "No. When an examination or identity portal requires live webcam or mobile camera capture, you must capture directly through the portal's camera module and never hold a printed photo up to the lens.",
        },
        {
          question: "Is signature background cleanup safe to use on photos?",
          answer:
            "No. Background cleanup is restricted to scanned signatures where gently brightening dim off-white paper helps legibility. Identity photograph rules typically prohibit any computer alteration or background editing.",
        },
      ]}
    >
      <ApplicationStudioTool />
    </ToolPage>
  );
}
