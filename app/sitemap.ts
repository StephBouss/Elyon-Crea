import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

/** Pages publiques à proposer à Google. Ajouter /realisations quand elle existera (Lot 6). */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/audit-gratuit`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/mentions-legales`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
