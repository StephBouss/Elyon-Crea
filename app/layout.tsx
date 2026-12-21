import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/site-config";

// Charte 2026 : Montserrat (titres) et Inter (textes), seulement les graisses utiles.
const montserrat = Montserrat({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-montserrat", display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Elyon Créa — Agence de communication 360° à Libreville",
    template: "%s · Elyon Créa",
  },
  description:
    "Elyon Créa, agence de communication 360° à Libreville (Gabon) : stratégie, identité visuelle, digital, print, événementiel et production audiovisuelle.",
  openGraph: { locale: "fr_FR", type: "website", siteName: "Elyon Créa" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${montserrat.variable} ${inter.variable}`}>
      <body className="min-h-dvh bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
