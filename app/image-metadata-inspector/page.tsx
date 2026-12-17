import { ToolPage } from "@/components/ToolPage";
import { createPageMetadata } from "@/lib/seo";
import type { ContentSection } from "@/content/types";
import { MetadataInspectorTool } from "@/tools/metadataInspector/MetadataInspectorTool";

export const metadata = createPageMetadata({
  title: "Image Metadata Inspector (EXIF & GPS)",
  description:
    "Check JPG, PNG, and WebP images for EXIF camera tags, GPS coordinates, XMP, ICC profiles, and PPI chunks locally in your browser without uploading.",
  path: "/image-metadata-inspector",
});

const inspectorContent: ContentSection[] = [
  {
    heading: "What image metadata headers can reveal",
    paragraphs: [
      "Photos saved directly by phones or cameras frequently contain APP1 EXIF headers storing camera model, capture timestamp, software version, and sometimes exact latitude/longitude GPS coordinates. PNG screenshots and graphics can also embed creation dates, tool names in tEXt/iTXt chunks, or pHYs print resolution ratios.",
      "Inspecting the binary container segments directly before posting or uploading lets you confirm whether location or device tags are actually present—or verify after stripping that no camera or location segments remain.",
    ],
  },
  {
    heading: "Inspection stays strictly read-only on your device",
    paragraphs: [
      "This inspector reads binary headers inside your browser tab without re-encoding or uploading pixels, filenames, or tags. Note that vendor-specific MakerNotes or undocumented custom chunks may remain opaque summaries outside standard EXIF, GPS, IPTC, XMP, ICC, and PNG chunk definitions.",
    ],
  },
];

export default function ImageMetadataInspectorPage() {
  return (
    <ToolPage
      title="Image Metadata Inspector"
      description="Inspect EXIF camera details, GPS coordinates, XMP, ICC color profiles, and resolution headers stored inside JPG, PNG, and WebP files locally in your browser."
      path="/image-metadata-inspector"
      toolId="image-metadata-inspector"
      content={inspectorContent}
      faq={[
        {
          question: "Does checking metadata upload my image?",
          answer:
            "No. Container markers and EXIF/PNG/WebP chunks are parsed directly in browser memory and never leave your device or touch analytics.",
        },
        {
          question: "Can this remove EXIF and GPS tags?",
          answer:
            "This page is read-only so you can inspect an unmodified file. Open Remove Image Metadata to re-encode a clean copy and confirm zero EXIF/GPS tags remain.",
        },
        {
          question: "Why does a canvas-exported image say Not set for Embedded PPI Header?",
          answer:
            "Standard browser Canvas exports clean pixel grids without writing EXIF XResolution/YResolution or PNG pHYs headers, which is expected for clean web and form exports.",
        },
      ]}
    >
      <MetadataInspectorTool />
    </ToolPage>
  );
}
