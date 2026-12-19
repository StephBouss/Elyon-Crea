import { siteConfig } from "@/lib/site-config";

/** Fiche « ProfessionalService » lue par Google (schema.org). Seulement des informations confirmées. */
export function ficheAgence() {
  const base = siteConfig.url.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: siteConfig.nom,
    url: `${base}/`,
    email: siteConfig.email,
    logo: `${base}/images/logos/elyon-crea-logo.svg`,
    image: `${base}/opengraph-image.png`,
    description:
      "Agence de communication 360° à Libreville : stratégie, identité visuelle, digital, print, événementiel et production audiovisuelle.",
    address: { "@type": "PostalAddress", addressLocality: "Libreville", addressCountry: "GA" },
    areaServed: { "@type": "Country", name: "Gabon" },
  };
}
