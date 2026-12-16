import Link from "next/link";
import { env } from "@/config/env";
import { routes } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact",
  description:
    "How to report a bug, ask a question, or get in touch with Image Reshaper without sending sensitive image files.",
  path: "/contact",
});

export default function ContactPage() {
  const email = env.contactEmail;

  return (
    <main id="main" className="prose-page mx-auto w-full flex-1 px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-4xl font-semibold tracking-tight text-ink">Contact</h1>
      <p>
        Image Reshaper runs locally in your web browser and does not use user accounts or
        server-side file storage. Because your images are never uploaded to us, there is no server
        upload log or conversion ticket history to look up.
      </p>

      <h2>How to reach us</h2>
      {email ? (
        <p>
          For bug reports, browser compatibility issues, content corrections, privacy inquiries, or
          general questions about {env.siteUrl}, email <a href={`mailto:${email}`}>{email}</a>. That
          mailbox is configured for the Image Reshaper domain.
        </p>
      ) : (
        <p>
          A public contact mailbox is not configured in this build. Check back once an operator
          email address is published.
        </p>
      )}

      <h2>What to include in a bug report</h2>
      <p>
        If a conversion, resize, crop, or compression task behaves unexpectedly, these details help
        us reproduce the issue quickly:
      </p>
      <ul>
        <li>The page URL or tool name (for example, /compress-to-100kb or /heic-to-jpg).</li>
        <li>
          Your browser and operating system (for example, Safari 17 on iPhone or Chrome on Windows).
        </li>
        <li>Input format, approximate file size, and pixel dimensions if known.</li>
        <li>The exact error message shown on screen.</li>
      </ul>

      <h2>Please do not attach sensitive documents</h2>
      <p>
        Do not email identity documents, passport photos, medical scans, or personal screenshots
        unless you are comfortable with that copy sitting in an email inbox. For routine upload
        troubleshooting, check our{" "}
        <Link href="/guides/image-upload-errors">upload error guide</Link> first—most issues can be
        diagnosed from the format and error message alone.
      </p>

      <h2>Related pages</h2>
      <p>
        <Link href={routes.about}>About Image Reshaper</Link>
        {" · "}
        <Link href={routes.privacy}>Privacy Policy</Link>
        {" · "}
        <Link href={routes.terms}>Terms of Use</Link>
        {" · "}
        <Link href={routes.guides}>Guides</Link>
      </p>
    </main>
  );
}
