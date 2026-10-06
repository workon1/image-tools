import { env } from "@/config/env";

export const siteConfig = {
  name: "Image Reshaper",
  shortName: "Reshaper",
  tagline: "Resize, compress and convert images",
  description:
    "Resize images to exact pixels, compress to a file-size limit, and convert JPG, PNG and WebP for free. Image processing stays in your browser.",
  url: env.siteUrl,
  contactEmail: env.contactEmail,
  locale: "en",
  defaultTitle: "Resize, Compress & Convert Images Online – Image Reshaper",
  keywords: [
    "image converter",
    "JPG to PNG",
    "PNG to WebP",
    "WebP to JPG",
    "browser image converter",
  ],
};

export const routes = {
  home: "/",
  converter: "/image-converter",
  guides: "/guides",
  privacy: "/privacy",
  terms: "/terms",
  contact: "/contact",
  about: "/about",
  licenses: "/licenses",
  doNotSell: "/do-not-sell",
  formatsHash: "/#supported-formats",
} as const;

export function absoluteUrl(path = "/"): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalized === "/" ? "" : normalized}`;
}
