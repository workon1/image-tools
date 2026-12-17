import { ToolPage } from "@/components/ToolPage";
import { createPageMetadata } from "@/lib/seo";
import type { ContentSection } from "@/content/types";
import { DimensionsCalculatorTool } from "@/tools/dimensionsCalculator/DimensionsCalculatorTool";

export const metadata = createPageMetadata({
  title: "Image Dimensions & PPI Print Calculator",
  description:
    "Convert between pixel dimensions and physical cm, mm, or inches at custom PPI/DPI, calculate simplified aspect ratios and megapixels, all in your browser.",
  path: "/image-dimensions-calculator",
});

const calculatorContent: ContentSection[] = [
  {
    heading: "How PPI converts physical measurements to pixels",
    paragraphs: [
      "Digital images are stored strictly as width × height grids of pixels. Physical print tools and forms specify centimetres, millimetres, or inches paired with a pixel density (commonly 300 PPI for photo prints or 96 PPI for screen planning): pixels = inches × PPI = (millimetres ÷ 25.4) × PPI.",
      "Always double-check whether an online upload portal enforces an explicit pixel minimum instead of a pure 300 PPI conversion—for example, UK digital passport rules mandate at least 600 × 750 px even though 35 × 45 mm at 300 PPI calculates to 413 × 531 px.",
    ],
  },
  {
    heading: "Calculated PPI vs. embedded EXIF/pHYs metadata",
    paragraphs: [
      "Changing PPI inside a browser dimension calculator tells you the pixel count needed for clean print detail, not an embedded EXIF XResolution or PNG pHYs header tag. When exporting an image through Image Resizer, Canvas sets exact pixels and strips EXIF/GPS headers for privacy.",
    ],
  },
];

export default function ImageDimensionsCalculatorPage() {
  return (
    <ToolPage
      title="Image Dimensions & Print Calculator"
      description="Convert pixels to cm, mm, and inches at any PPI, or compute exact target pixel counts, simplified aspect ratio, and megapixels without uploading."
      path="/image-dimensions-calculator"
      toolId="image-dimensions-calculator"
      content={calculatorContent}
      faq={[
        {
          question: "How many pixels is 3.5 × 4.5 cm at 300 PPI?",
          answer:
            "Converting 35 × 45 mm at 300 PPI rounds to 413 × 531 pixels. Check your receiving website's official rules first, because many digital portals mandate larger minimums such as 600 × 750 px or 630 × 810 px.",
        },
        {
          question: "Does reading dimensions from my local photo upload it?",
          answer:
            "No. Clicking Read pixels from local image inspects width and height directly in your browser tab without uploading any file.",
        },
        {
          question: "Why is uncompressed RGBA buffer size larger than my JPG?",
          answer:
            "Uncompressed RGBA calculates 4 bytes per pixel in memory. JPEG and WebP compress files far smaller on disk, while the browser still decodes the full RGBA buffer during editing.",
        },
      ]}
    >
      <DimensionsCalculatorTool />
    </ToolPage>
  );
}
