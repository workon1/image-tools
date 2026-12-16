import { ToolPage } from "@/components/ToolPage";
import { base64Content } from "@/content/hubs";
import { createPageMetadata } from "@/lib/seo";
import { ImageToBase64Tool } from "@/tools/imageToBase64/ImageToBase64Tool";

export const metadata = createPageMetadata({
  title: "Image to Base64",
  description: "Convert an image to a Base64 data URL in your browser. Nothing is uploaded.",
  path: "/image-to-base64",
});

export default function ImageToBase64Page() {
  return (
    <ToolPage
      title="Image to Base64"
      description="Get a data URL you can paste into HTML, CSS, or JSON. The file is encoded on your device."
      path="/image-to-base64"
      toolId="image-to-base64"
      content={base64Content}
      faq={[
        {
          question: "Should I use Base64 in production pages?",
          answer:
            "Small icons (under roughly 10 KB) can be inlined cleanly in CSS or HTML templates. Large photos bloat HTML by about 33% and cannot be cached separately by the browser.",
        },
        {
          question: "Does Base64 strip EXIF metadata?",
          answer:
            "No. This tool encodes the exact bytes of your file. Run the photo through Remove Image Metadata first if you do not want camera or GPS tags embedded in the data URL.",
        },
        {
          question: "Are my images uploaded to generate Base64?",
          answer:
            "No. FileReader encodes the file directly in your browser memory and never transmits image data to a server.",
        },
      ]}
    >
      <ImageToBase64Tool />
    </ToolPage>
  );
}
