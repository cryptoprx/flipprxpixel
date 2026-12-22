import type { Metadata, Viewport } from "next";
import { Press_Start_2P } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";

const pixelFont = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#071326",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.flipprx.app"),
  title: "FLIPPRX — Retro Pixel Platformer | 3 Heroes, 10 Stages & Boss Battles",
  description:
    "Flip the Grid in FLIPPRX — a crisp 16-bit arcade pixel platformer featuring 3 heroes (FLIP, TURBO, TANK), 4 synth-chart biomes, 10 stages, and epic Boss Battles against Emperor Viper and Overlord Rektus!",
  keywords:
    "FLIPPRX pixel game, retro platformer, pixel art game, mobile platformer, Android arcade game, 16-bit game, boss fight platformer, flipprx",
  authors: [{ name: "FLIPPRX" }],
  creator: "FLIPPRX",
  publisher: "FLIPPRX",
  applicationName: "FLIPPRX Pixel Game",
  category: "game",
  classification: "Retro Platformer Game",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.flipprx.app",
    title: "FLIPPRX — Flip the Grid! 3 Heroes, 10 Stages & Boss Battles",
    description:
      "Play FLIP, TURBO, or TANK across 10 stages, 4 synth biomes, Market Portals, and epic pixel Boss Battles against Emperor Viper & Overlord Rektus!",
    siteName: "FLIPPRX",
    images: [
      {
        url: "https://www.flipprx.app/og-banner.png",
        width: 1200,
        height: 630,
        alt: "FLIPPRX — Flip the Grid, 3 Heroes & Boss Battles",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@flipprx",
    creator: "@flipprx",
    title: "FLIPPRX — Flip the Grid! 3 Heroes, 10 Stages & Boss Battles",
    description:
      "Choose FLIP, TURBO, or TANK across 10 stages and defeat Overlord Rektus! Play free on Mobile, Android & Desktop.",
    images: [
      {
        url: "https://www.flipprx.app/og-banner.png",
        width: 1200,
        height: 630,
        alt: "FLIPPRX — Flip the Grid, 3 Heroes & Boss Battles",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", sizes: "256x256", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "256x256", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  manifest: "/manifest.json",
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${pixelFont.variable}`}
        style={{ fontFamily: "var(--font-pixel), monospace" }}
      >
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
