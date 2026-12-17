import type { ImageFormat } from "@/lib/formatUtils";

export type ApplicationDocumentKind = "photograph" | "signature";

export type ApplicationPreset = {
  id: string;
  authority: string;
  examName: string;
  cycle: string;
  documentType: ApplicationDocumentKind;
  requirements: {
    format: ImageFormat;
    width?: number;
    height?: number;
    physicalNote?: string;
    minBytes: number;
    maxBytes: number;
    liveCaptureRequired: boolean;
    liveCaptureNote?: string;
  };
  officialNoticeUrl: string;
  pdfPageNumber: string;
  quotedRequirement: string;
  verifiedOn: string;
  expiresOn?: string;
  expired: boolean;
  /** Must remain false until reviewed and approved by the site owner. */
  approved: boolean;
};

/**
 * Staged examination/application preset candidates documented in
 * VERIFIED_APPLICATION_PRESETS.md. None are enabled in the UI until explicitly
 * reviewed and approved (and non-expired).
 */
export const VERIFIED_PRESET_CANDIDATES: readonly ApplicationPreset[] = [
  {
    id: "upsc-caf-photograph",
    authority: "Union Public Service Commission (UPSC)",
    examName: "UPSC Common Application Form (CAF) — Photograph",
    cycle: "Active CAF Portal Instructions (verify active exam notice dates per exam)",
    documentType: "photograph",
    requirements: {
      format: "jpeg",
      minBytes: 20_000,
      maxBytes: 200_000,
      liveCaptureRequired: true,
      liveCaptureNote:
        "UPSC CAF also mandates capturing a Live Photograph via webcam or mobile QR code matched against the uploaded passport photo; a prepared file cannot replace mandatory live capture.",
    },
    officialNoticeUrl:
      "https://upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf",
    pdfPageNumber: "Pages 2 & 4",
    quotedRequirement:
      "Upload a photo named photo in jpg format with a file size between 20KB and 200KB... Capture of live photograph shall be mandatory for submission of the application for any examination.",
    verifiedOn: "2026-12-16",
    expired: false,
    approved: false,
  },
  {
    id: "upsc-caf-triple-signature",
    authority: "Union Public Service Commission (UPSC)",
    examName: "UPSC Common Application Form (CAF) — Triple Signature",
    cycle: "Active CAF Portal Instructions (verify active exam notice dates per exam)",
    documentType: "signature",
    requirements: {
      format: "jpeg",
      width: 350,
      height: 500,
      minBytes: 20_000,
      maxBytes: 100_000,
      liveCaptureRequired: false,
    },
    officialNoticeUrl:
      "https://upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf",
    pdfPageNumber: "Page 5",
    quotedRequirement:
      "Candidate should sign their own signature three times vertically (one below the other) on a plain white paper using a black ink... File size: 20 KB – 100 KB; Image dimensions: 350 - 500 pixels.",
    verifiedOn: "2026-12-16",
    expired: false,
    approved: false,
  },
  {
    id: "ssc-steno-ldce-2026-signature",
    authority: "Staff Selection Commission (SSC)",
    examName: "SSC Grade 'C' Stenographers LDCE 2026 — Signature",
    cycle: "2026 (Applications closed 08.12.2026)",
    documentType: "signature",
    requirements: {
      format: "jpeg",
      physicalNote: "About 6.0 cm (width) × 2.0 cm (height); pixel count not specified by PDF",
      minBytes: 10_000,
      maxBytes: 20_000,
      liveCaptureRequired: true,
      liveCaptureNote:
        "SSC does not accept uploaded passport photos for applications; live photograph capture is mandatory and photographing a pre-existing printed photo results in rejection.",
    },
    officialNoticeUrl:
      "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_STENO-LDC_2026.pdf",
    pdfPageNumber: "Pages 1, 4–5",
    quotedRequirement:
      "Candidates are required to upload the scanned signature in JPEG format (10 to 20 KB). The image dimension of the signature should be about 6.0 cm (width) x 2.0 cm (height).",
    verifiedOn: "2026-12-16",
    expiresOn: "2026-12-08",
    expired: true,
    approved: false,
  },
  {
    id: "nta-neet-ug-2026-photograph",
    authority: "National Testing Agency (NTA)",
    examName: "NEET (UG) 2026 — Passport Size Photograph & Signature",
    cycle: "2026 (Applications closed 08.03.2026)",
    documentType: "photograph",
    requirements: {
      format: "jpeg",
      minBytes: 10_000,
      maxBytes: 200_000,
      liveCaptureRequired: true,
      liveCaptureNote:
        "NEET (UG)-2026 also mandated uploading a live photograph captured via webcam/camera (matched with Aadhaar records) in addition to the scanned passport photograph.",
    },
    officialNoticeUrl:
      "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf",
    pdfPageNumber: "Pages 7 & 21–22",
    quotedRequirement:
      "80% area of the image should be candidate's face. Photograph should be in JPG/JPEG format (clearly legible) between 10 kb to 200 kb... Signature file should be in JPG/JPEG format between 10 kb to 100 kb.",
    verifiedOn: "2026-12-16",
    expiresOn: "2026-03-08",
    expired: true,
    approved: false,
  },
];

/** Returns only owner-approved, non-expired presets. */
export function getPublishedApplicationPresets(): ApplicationPreset[] {
  return VERIFIED_PRESET_CANDIDATES.filter((preset) => preset.approved && !preset.expired);
}
