import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

/** Pages publiques à proposer à Google. Ajouter /realisations et /mentions-legales quand elles existeront (Lot 6). */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/audit-gratuit`, changeFrequency: "monthly", priority: 0.8 },
  ];
}
