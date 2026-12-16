import { ToolPage } from "@/components/ToolPage";
import { compressPageContent } from "@/content/tools";
import { TARGET_200KB_BYTES } from "@/lib/constants";
import { createPageMetadata } from "@/lib/seo";
import { TargetCompressorTool } from "@/tools/targetCompressor/TargetCompressorTool";

export const metadata = createPageMetadata({
  title: "Compress Image to 200 KB",
  description:
    "Compress a JPG, PNG, or WebP image down to 200 KB or less as JPG or WebP, entirely in your browser.",
  path: "/compress-to-200kb",
});

export default function CompressTo200KbPage() {
  return (
    <ToolPage
      title="Compress to 200 KB"
      description="Aim for a 200 KB file when a form or mailbox rejects larger uploads. Processing stays on your device."
      path="/compress-to-200kb"
      toolId="compress-to-200kb"
      content={compressPageContent["compress-to-200kb"]}
      faq={[
        {
          question: "JPG or WebP output?",
          answer:
            "Choose WebP when smaller file size or transparency matters and the destination accepts it. Use JPG when the portal only accepts JPEG.",
        },
        {
          question: "Can I compress a PNG to 200 KB?",
          answer:
            "Yes. Select your PNG and export as JPG or WebP. Because PNG is lossless, converting to a lossy format is what brings the size under 200 KB.",
        },
        {
          question: "What happens if my image is already under 200 KB?",
          answer:
            "If the input is already 200,000 bytes or smaller and matches your chosen output format, the tool returns it unchanged without re-encoding.",
        },
        {
          question: "Are my files uploaded to a server?",
          answer:
            "No. Decoding, quality search, and scaling run locally in your browser tab. Closing the page discards the working copy.",
        },
      ]}
    >
      <TargetCompressorTool maxBytes={TARGET_200KB_BYTES} toolId="compress-to-200kb" />
    </ToolPage>
  );
}
