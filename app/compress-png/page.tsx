import { ToolPage } from "@/components/ToolPage";
import { compressPageContent } from "@/content/tools";
import { createPageMetadata } from "@/lib/seo";
import { ImageCompressorTool } from "@/tools/imageCompressor/ImageCompressorTool";

export const metadata = createPageMetadata({
  title: "Compress PNG Images Online",
  description:
    "Compress PNG images in your browser while preserving lossless PNG and transparency by default, or explicitly switch to WebP or JPG. Files never leave your device.",
  path: "/compress-png",
});

export default function CompressPngPage() {
  return (
    <ToolPage
      title="Compress PNG Images Online"
      description="Preserves lossless PNG and transparency by default, scaling pixel dimensions when needed to reach a smaller byte target. Switch explicitly to WebP or JPG only if you choose lossy encoding."
      path="/compress-png"
      toolId="compress-png"
      content={compressPageContent["compress-png"]}
      faq={[
        {
          question: "Does this keep my file as a PNG?",
          answer:
            "Yes. PNG is selected by default so your output keeps lossless pixels, transparency, and a .png extension unless you explicitly switch the output format to WebP or JPG.",
        },
        {
          question: "What happens if I switch to JPG or WebP?",
          answer:
            "Switching output format converts with lossy compression. WebP preserves transparent pixels, whereas JPG removes transparency and fills transparent pixels with your chosen background color (white by default).",
        },
        {
          question: "Are files uploaded?",
          answer: "No. Compression runs in this browser. Closing the tab discards the files.",
        },
      ]}
    >
      <ImageCompressorTool toolId="compress-png" lockedInput="png" />
    </ToolPage>
  );
}
