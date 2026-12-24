import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getSiteUrl } from "@/lib/site-url";

const archivo = localFont({
  src: "./../fonts/Archivo-latin.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  display: "swap",
  style: "normal",
});

const inter = localFont({
  src: "./../fonts/Inter-latin.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
  style: "normal",
});

// Archivo Expanded italique (OFL) : réservé au nom de marque et aux très grands titres.
const archivoWide = localFont({
  src: "./../fonts/Archivo-ExpandedItalic-latin.woff2",
  variable: "--font-archivo-wide",
  display: "swap",
  weight: "800",
  style: "italic",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: {
    default: "MEKAZONE — Auto, moto, électronique et quincaillerie",
    template: "%s — MEKAZONE",
  },
  description:
    "MEKAZONE : pièces et accessoires pour l'auto et la moto, électronique et quincaillerie.",
  openGraph: {
    title: "MEKAZONE — Auto, moto, électronique et quincaillerie",
    description:
      "MEKAZONE : pièces et accessoires pour l'auto et la moto, électronique et quincaillerie.",
    siteName: "MEKAZONE",
    type: "website",
    locale: "fr_SN",
    images: [{ url: "/og/og-accueil.jpg", width: 1200, height: 630, alt: "MEKAZONE" }],
  },
  icons: {
    icon: [
      { url: "/brand/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/brand/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/brand/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${archivo.variable} ${inter.variable} ${archivoWide.variable}`}>
      <body className="min-h-screen bg-white font-body text-noir antialiased">
        {children}
      </body>
    </html>
  );
}
