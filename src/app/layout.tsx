import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getSiteUrl } from "@/lib/site-url";

const archivo = localFont({
  src: "./../fonts/Archivo-latin.woff2",
  variable: "--font-archivo",
  display: "swap",
  style: "normal",
});

const inter = localFont({
  src: "./../fonts/Inter-latin.woff2",
  variable: "--font-inter",
  display: "swap",
  style: "normal",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: {
    default: "MEKAZONE — Pièces auto, moto et tech",
    template: "%s — MEKAZONE",
  },
  description:
    "MEKAZONE : pièces, accessoires et équipements pour l'automobile, la moto et la tech.",
  openGraph: {
    title: "MEKAZONE — Pièces auto, moto et tech",
    description:
      "MEKAZONE : pièces, accessoires et équipements pour l'automobile, la moto et la tech.",
    siteName: "MEKAZONE",
    type: "website",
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
    <html lang="fr" className={`${archivo.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-gris-clair font-body text-noir antialiased">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-noir focus:shadow-elevated"
        >
          Aller au contenu
        </a>
        <SiteHeader />
        <main id="contenu" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
