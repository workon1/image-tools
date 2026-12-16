import { ToolPage } from "@/components/ToolPage";
import { faviconContent } from "@/content/hubs";
import { createPageMetadata } from "@/lib/seo";
import { FaviconGeneratorTool } from "@/tools/faviconGenerator/FaviconGeneratorTool";

export const metadata = createPageMetadata({
  title: "Favicon Generator",
  description: "Create favicon.ico and PNG app icons from an image, entirely in your browser.",
  path: "/favicon-generator",
});

export default function FaviconGeneratorPage() {
  return (
    <ToolPage
      title="Favicon Generator"
      description="Upload a logo or photo. We square-crop the center and export 16, 32, 48, and 180 pixel icons plus favicon.ico."
      path="/favicon-generator"
      toolId="favicon-generator"
      content={faviconContent}
      faq={[
        {
          question: "How do I use these files?",
          answer:
            "Place favicon.ico in your site root, and link apple-touch-icon.png (180×180) and the 16×16, 32×32, and 48×48 PNG files in your HTML head.",
        },
        {
          question: "Does this generate 192×192 or 512×512 PWA icons?",
          answer:
            "No. This tool exports 16, 32, 48, and 180 pixel PNGs plus a 32×32 favicon.ico. Use Image Resizer if you need 192×192 or 512×512 icons for a web app manifest.",
        },
        {
          question: "What happens if my uploaded logo is not square?",
          answer:
            "The generator automatically crops a centered square from your source image before scaling each icon size. For custom framing, crop it in Image Cropper first.",
        },
        {
          question: "Is transparency preserved?",
          answer:
            "Yes. The PNG icons and the PNG-encoded favicon.ico preserve transparent backgrounds from PNG or WebP sources.",
        },
      ]}
    >
      <FaviconGeneratorTool />
    </ToolPage>
  );
}
