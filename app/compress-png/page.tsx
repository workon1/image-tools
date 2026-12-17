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
      description="Keeps .png format and transparency by default, reducing pixel dimensions when needed to hit a smaller byte target (browser Canvas does not run palette/OptiPNG optimization). Explicitly switch to WebP or JPG only if you choose lossy encoding at full resolution."
      path="/compress-png"
      toolId="compress-png"
      content={compressPageContent["compress-png"]}
      faq={[
        {
          question: "Does keeping PNG preserve every original pixel?",
          answer:
            "PNG encoding introduces no lossy JPEG compression artifacts and preserves alpha transparency. However, if reaching your target percentage requires scaling dimensions smaller than the original image, spatial pixel count is reduced—it is not identical to running offline lossless optimizers like OptiPNG or pngquant.",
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
