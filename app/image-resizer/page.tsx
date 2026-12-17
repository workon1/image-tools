import { ToolPage } from "@/components/ToolPage";
import { resizerContent } from "@/content/hubs";
import { createPageMetadata } from "@/lib/seo";
import { ImageResizerTool } from "@/tools/imageResizer/ImageResizerTool";

export const metadata = createPageMetadata({
  title: "Image Resizer (Pixels, cm, in & KB)",
  description:
    "Resize JPG, PNG, and WebP images to exact pixels, cm, mm, or inches (with PPI math), choose Fit, Crop, or Stretch, and meet optional min/max KB targets in your browser.",
  path: "/image-resizer",
});

export default function ImageResizerPage() {
  return (
    <ToolPage
      title="Image Resizer"
      description="Resize images in your browser to exact pixel dimensions or cm, mm, and inches calculated at your chosen PPI. Optionally set minimum and maximum KB limits with independent output validation—no server upload."
      path="/image-resizer"
      toolId="image-resizer"
      content={resizerContent}
      faq={[
        {
          question: "Does resizing upload my photo?",
          answer: "No. Decoding, resizing, and KB optimization run in your browser tab and never upload files to a server.",
        },
        {
          question: "Does setting cm, mm, or inches embed PPI/DPI metadata in the file?",
          answer:
            "No. Physical units multiply your chosen PPI into the exact output pixel width and height (for example 3.5 × 4.5 cm at 300 PPI = 413 × 531 px). Standard browser canvas export strips EXIF/JFIF pHYs resolution tags.",
        },
        {
          question: "What is the difference between Fit & Pad, Crop, and Stretch?",
          answer:
            "Fit & Pad scales the whole photo inside the target frame with transparent (PNG/WebP) or solid color padding. Crop fills the entire target box from the center and trims overlapping edges. Stretch changes proportions to match width and height.",
        },
        {
          question: "What if a minimum KB requirement cannot be reached?",
          answer:
            "The resizer first tries maximum supported encoder quality. It never pads random bytes or silently enlarges pixels. If exact pixel dimensions are optional, you can explicitly opt into proportional upscaling, or switch to lossless PNG.",
        },
      ]}
    >
      <ImageResizerTool />
    </ToolPage>
  );
}
