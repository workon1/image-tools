import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { ConsentManager } from "@/components/ConsentManager";
import { env } from "@/config/env";
import { AnalyticsPageView } from "@/components/AnalyticsPageView";
import { ConsentMode } from "@/components/ConsentMode";
import { Footer } from "@/components/Footer";
import { GoogleTag } from "@/components/GoogleTag";
import { GpcConsent } from "@/components/GpcConsent";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";
import { webApplicationJsonLd, websiteJsonLd } from "@/lib/structuredData";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.defaultTitle,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  other: env.adsenseClientId ? { "google-adsense-account": env.adsenseClientId } : {},
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.defaultTitle,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.defaultTitle,
    description: siteConfig.description,
  },
  alternates: {
    canonical: siteConfig.url,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full max-w-full overflow-x-clip antialiased`}
    >
      <body className="flex min-h-full max-w-full flex-col overflow-x-clip bg-paper font-sans text-ink">
        <ConsentMode />
        <GoogleTag />
        <GpcConsent />
        <ConsentManager />
        <JsonLd data={websiteJsonLd()} />
        <JsonLd data={webApplicationJsonLd()} />
        <AnalyticsPageView />
        <Header />
        <noscript>
          <p className="mx-auto max-w-4xl px-4 py-4">
            Guides and instructions are readable without JavaScript. Enable JavaScript to process
            images locally in your browser.
          </p>
        </noscript>
        {children}
        <Footer />
      </body>
    </html>
  );
}
