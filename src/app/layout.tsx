import { Colophon } from "@/app/_components/Colophon";
import { ServiceWorkerRegister } from "@/app/_components/ServiceWorkerRegister";
import {
  BRAND_NAME,
  HOME_OG_IMAGE_URL,
  SITE_DESCRIPTION,
} from "@/lib/constants";
import { absoluteUrl } from "@/lib/site";
import type { Metadata } from "next";
import { IBM_Plex_Sans, Playfair_Display, Source_Serif_4 } from "next/font/google";
import cn from "classnames";

import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const ibmPlex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl("/")),
  title: {
    default: BRAND_NAME,
    template: `%s | ${BRAND_NAME}`,
  },
  description: SITE_DESCRIPTION,
  appleWebApp: {
    capable: true,
    title: "AI Démêlé Studio",
    statusBarStyle: "default",
  },
  openGraph: {
    title: BRAND_NAME,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    siteName: BRAND_NAME,
    images: [{ url: absoluteUrl(HOME_OG_IMAGE_URL) }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND_NAME,
    description: SITE_DESCRIPTION,
    images: [absoluteUrl(HOME_OG_IMAGE_URL)],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        playfair.variable,
        sourceSerif.variable,
        ibmPlex.variable,
      )}
    >
      <head>
        <link rel="icon" href="/favicon/favicon.svg?v=2" type="image/svg+xml" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/favicon/apple-touch-icon.png?v=2"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon/favicon-32x32.png?v=2"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon/favicon-16x16.png?v=2"
        />
        <link rel="manifest" href="/favicon/site.webmanifest?v=2" />
        <link
          rel="mask-icon"
          href="/favicon/safari-pinned-tab.svg?v=2"
          color="#7F1D1D"
        />
        <link rel="shortcut icon" href="/favicon/favicon.ico?v=2" />
        <meta name="msapplication-TileColor" content="#F4ECE0" />
        <meta
          name="msapplication-config"
          content="/favicon/browserconfig.xml"
        />
        <meta name="theme-color" content="#F4ECE0" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="AI Démêlé Studio" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="default"
        />
        <link rel="alternate" type="application/rss+xml" href="/feed.xml" />
      </head>
      <body className="font-serif paper-grain text-ink antialiased">
        <ServiceWorkerRegister />
        <div className="min-h-screen flex flex-col">
          <div className="flex-1">{children}</div>
          <Colophon />
        </div>
      </body>
    </html>
  );
}
