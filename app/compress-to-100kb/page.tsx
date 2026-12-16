import { ToolPage } from "@/components/ToolPage";
import { compressPageContent } from "@/content/tools";
import { TARGET_100KB_BYTES } from "@/lib/constants";
import { createPageMetadata } from "@/lib/seo";
import { TargetCompressorTool } from "@/tools/targetCompressor/TargetCompressorTool";

export const metadata = createPageMetadata({
  title: "Compress Image to 100 KB",
  description:
    "Compress a JPG, PNG, or WebP image down to 100 KB or less as JPG or WebP, entirely in your browser.",
  path: "/compress-to-100kb",
});

export default function CompressTo100KbPage() {
  return (
    <ToolPage
      title="Compress to 100 KB"
      description="Aim for a 100 KB file for forms, email, and uploads with size limits. Quality is reduced first; the image is scaled down only if needed."
      path="/compress-to-100kb"
      toolId="compress-to-100kb"
      content={compressPageContent["compress-to-100kb"]}
      faq={[
        {
          question: "Will every image fit under 100 KB?",
          answer:
            "Very large or highly detailed photos may need smaller pixel dimensions first. If our bounded search cannot reach 100,000 bytes, you will see a clear failure message instead of an oversized file.",
        },
        {
          question: "Can I upload a PNG file?",
          answer:
            "Yes. PNG inputs are converted to JPG or WebP because lossless PNG rarely hits 100 KB on photographs. Choose WebP if you need transparency.",
        },
        {
          question: "Does this target 100,000 bytes or 102,400 bytes?",
          answer:
            "It targets 100,000 bytes (decimal 100 KB), so the download passes both 100,000-byte and 102,400-byte (100 KiB) upload checks.",
        },
        {
          question: "Will my pixel dimensions change?",
          answer:
            "Not unless quality reduction alone cannot reach 100 KB. If scaling is needed, the result summary reports the exact output width and height.",
        },
      ]}
    >
      <TargetCompressorTool maxBytes={TARGET_100KB_BYTES} toolId="compress-to-100kb" />
    </ToolPage>
  );
}
