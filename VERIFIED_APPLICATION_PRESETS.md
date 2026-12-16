# Verified Application Presets (Pending Owner Approval)

**Verification Date:** 2026-12-16  
**Code Definition:** [`lib/applicationPresets.ts`](file:///Users/dimpu/Desktop/Project/Image_tools/lib/applicationPresets.ts) (`getPublishedApplicationPresets()` currently returns `[]` — **zero presets enabled**)

> **Approval Policy:** No examination or government preset is active in the live UI until explicitly approved by the site owner. Expired examination cycles remain disabled permanently unless updated from an active official notice.

---

## 1. Union Public Service Commission (UPSC) — CAF Portal Instructions

- **Authority Name:** Union Public Service Commission (UPSC)
- **Examination Cycle:** Active Common Application Form (CAF) general photo/signature instructions (`upsconline.nic.in`, ongoing module — applicants must check specific exam notice dates)
- **Applicability & Expiry:** Applies to UPSC CAF portal uploads unless superseded by a specific exam notification; **Expiry:** None printed on instruction PDF (`verifiedOn: 2026-12-16`); `approved: false`
- **Official Notice URL:** https://upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf
- **PDF Page Numbers:** Pages 2, 4, and 5 (of 7)

### Proposed Preset 1A — Photograph
- **Document Type:** `photograph`
- **Exact Requirements:**
  - Format: JPG (`photo.jpg`)
  - File Size: `20 KB – 200 KB`
  - Framing: Colour photo, plain white background, frontal view, face covers `75%` (`3/4th` area), both ears visible, NOT signed
  - Live Capture Mandate: Mandatory Live Photograph captured via webcam or mobile QR code matched against uploaded photo
- **Relevant Quoted Requirement (Pages 2 & 4):**
  > "Upload a photo named photo in jpg format with a file size between 20KB and 200KB... Make sure your face covers 75% i.e. 3/4th area of the photo... Capture of live photograph shall be mandatory for submission of the application for any examination."

### Proposed Preset 1B — Triple Signature
- **Document Type:** `signature`
- **Exact Requirements:**
  - Format: JPG (`signature.jpg`)
  - File Size: `20 KB – 100 KB`
  - Dimensions: `350 – 500 pixels`
  - Layout: Sign three times vertically (one below the other) on plain white unlined paper in black ink
- **Relevant Quoted Requirement (Page 5):**
  > "Candidate should sign their own signature three times vertically (one below the other) on a plain white paper using a black ink... Ensure the file meets the following specifications: i. File size: 20 KB – 100 KB ii. Image dimensions: 350 - 500 pixels"

---

## 2. Staff Selection Commission (SSC) — Live Photo & Signature Policy

- **Authority Name:** Staff Selection Commission (SSC)
- **Examination Cycle:** Grade 'C' Stenographers Limited Departmental Competitive Examination, 2026 (published `2026-11-17`, application window `2026-11-17` to `2026-12-08`)
- **Document Type:** `signature` (Live photograph required for applicant photo — file upload NOT supported)
- **Applicability & Expiry:** **EXPIRED** as of `2026-12-08` (`expired: true`, `approved: false`) — retained strictly as an audited reference illustrating SSC's live-photo mandate and signature rules; **must NOT be enabled for live applicants without an active 2027 notice.**
- **Official Notice URL:** https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_STENO-LDC_2026.pdf
- **PDF Page Numbers:** Pages 1, 4, and 5 (of 39)
- **Exact Requirements:**
  - Photograph: Pre-existing photograph upload is NOT accepted; mandatory live webcam/mobile capture
  - Signature Format: JPEG / JPG
  - Signature File Size: `10 KB – 20 KB`
  - Signature Layout / Physical Dimensions: About `6.0 cm (width) × 2.0 cm (height)` (no pixel size stated in notice)
- **Relevant Quoted Requirement (Pages 4–5):**
  > "For applying, the candidate is not required to have a pre-existing photograph of himself/herself. The application module has been designed to capture a live photograph of the candidate filling up the application form... In no case should the candidate capture the photograph of his/her pre-existing photograph. All such Online Application Forms where the photograph of his/her pre-existing photograph is captured will be rejected summarily... Candidates are required to upload the scanned signature in JPEG format (10 to 20 KB). The image dimension of the signature should be about 6.0 cm (width) x 2.0 cm (height)."

---

## 3. National Testing Agency (NTA) — NEET (UG) 2026

- **Authority Name:** National Testing Agency (NTA)
- **Examination Cycle:** NEET (UG) – 2026 (application window `2026-02-08` to `2026-03-08`, exam `2026-05-03`)
- **Document Types:** `photograph` and `signature`
- **Applicability & Expiry:** **EXPIRED** as of `2026-03-08` (`expired: true`, `approved: false`) — do not enable until verified against an active 2027 NTA Information Bulletin.
- **Official Notice URL:** https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf
- **PDF Page Numbers:** Pages 7, 21, and 22 (of 124)
- **Exact Requirements:**
  - Passport Photograph: JPG/JPEG, `10 KB – 200 KB`, colour or B&W, white background, `80%` face visibility including ears (without mask); separate mandatory webcam/camera Live Photograph during form fill
  - Signature: JPG/JPEG, `10 KB – 100 KB`
  - Physical Prints Retained for Counselling: Passport size + `4" × 6"` Postcard size colour photos
- **Relevant Quoted Requirement (Pages 21–22):**
  > "The recent passport size photograph should be either in colour or black & white with 80% face (without mask) visible including ears against white background. 80% area of the image should be candidate’s face. Photograph should be in JPG/JPEG format (clearly legible) between 10 kb to 200 kb. ii. Signature file should be in JPG/JPEG format between 10 kb to 100 kb... The candidate will have to upload his/her live photograph at the time of filling of the application form."

---

## Summary Before Owner Sign-Off

| Preset ID | Active in UI? | Cycle Status (`2026-12-16`) | Owner Action Needed |
| --- | --- | --- | --- |
| `upsc-caf-photograph` / `upsc-caf-triple-signature` | No (`approved: false`) | Portal instructions active; verify cycle | Approve or reject for live inclusion |
| `ssc-steno-ldce-2026-signature` | No (`approved: false`, `expired: true`) | Closed `2026-12-08` | Keep disabled until 2027 SSC notice checked |
| `nta-neet-ug-2026-photograph` | No (`approved: false`, `expired: true`) | Closed `2026-03-08` | Keep disabled until 2027 NTA bulletin published |
