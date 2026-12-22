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

const SITE_URL = "https://www.flipprx.app";
const OG_IMAGE_URL = `${SITE_URL}/og-flipprx-v2.png`;
const OG_IMAGE_ALT =
  "FLIPPRX 2.0 — Flip the Grid! 3 Playable Heroes (FLIP, TURBO, TANK), 10 Stages & Pixel Boss Battles";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  title: {
    default: "FLIPPRX — Free 16-Bit Pixel Platformer | 3 Heroes, 10 Stages & Boss Battles",
    template: "%s | FLIPPRX",
  },
  description:
    "Flip the Grid in FLIPPRX 2.0 — a free 16-bit pixel platformer on Web & Android with 3 heroes (FLIP, TURBO, TANK), 10 stages, and Emperor Viper & Overlord Rektus bosses.",
  keywords: [
    "FLIPPRX",
    "FLIPPRX game",
    "FLIPPRX pixel platformer",
    "free retro platformer",
    "16-bit pixel art game",
    "browser platformer game",
    "HTML5 arcade game",
    "Android pixel platformer",
    "mobile arcade platformer",
    "boss battle platformer",
    "offline PWA game",
    "indie pixel game",
  ],
  authors: [{ name: "FLIPPRX", url: SITE_URL }],
  creator: "FLIPPRX",
  publisher: "FLIPPRX",
  applicationName: "FLIPPRX",
  category: "games",
  classification: "Retro 16-Bit Pixel Platformer Game",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  appleWebApp: {
    capable: true,
    title: "FLIPPRX",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/`,
    siteName: "FLIPPRX",
    title: "FLIPPRX 2.0 — Flip the Grid! 3 Heroes, 10 Stages & Boss Battles",
    description:
      "Play free on Web & Android! Master FLIP, TURBO, or TANK across 10 sequential stages, 4 cyber-chart biomes, and brutal pixel Boss Battles against Emperor Viper & Overlord Rektus.",
    images: [
      {
        url: OG_IMAGE_URL,
        secureUrl: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: OG_IMAGE_ALT,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@flipprx",
    creator: "@flipprx",
    title: "FLIPPRX 2.0 — Flip the Grid! 3 Heroes, 10 Stages & Boss Battles",
    description:
      "Pick FLIP, TURBO, or TANK and beat all 10 stages to defeat Emperor Viper & Overlord Rektus. Play free on Web & Android!",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: OG_IMAGE_ALT,
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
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
