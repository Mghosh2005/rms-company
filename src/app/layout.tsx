import React from "react";
import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Instrument_Serif,
  JetBrains_Mono,
  Manrope,
} from "next/font/google";
import { resolvePublicSiteBaseUrl } from "@/lib/cms";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const resolvedSiteOrigin = resolvePublicSiteBaseUrl() || "http://localhost:3000";
const defaultMetadataBase = new URL(resolvedSiteOrigin);

export const metadata: Metadata = {
  metadataBase: defaultMetadataBase,
  title: "RMS — The Intelligence Behind Every Great Service",
  description:
    "An intelligent operating platform connecting every part of your food business — from the first customer interaction to the final business insight.",
  openGraph: {
    title: "RMS — The Intelligence Behind Every Great Service",
    description:
      "An intelligent operating platform connecting every part of your food business — from the first customer interaction to the final business insight.",
    type: "website",
    siteName: "RMS",
  },
  twitter: {
    card: "summary_large_image",
    title: "RMS — The Intelligence Behind Every Great Service",
    description:
      "An intelligent operating platform connecting every part of your food business — from the first customer interaction to the final business insight.",
  },
  icons: {
    icon: "/branding/rms-icon-192.png",
    apple: "/branding/rms-icon-192.png",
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
      className={`${manrope.variable} ${instrumentSerif.variable} ${cormorant.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#090D12] text-[#EAE5DC] antialiased">
        {children}
      </body>
    </html>
  );
}
