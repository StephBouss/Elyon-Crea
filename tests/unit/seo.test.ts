import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { ficheAgence } from "@/lib/donnees-structurees";

describe("référencement", () => {
  it("le plan du site liste l’accueil, l’audit gratuit et les mentions légales", () => {
    const urls = sitemap().map((p) => new URL(p.url).pathname);
    expect(urls).toEqual(["/", "/audit-gratuit", "/realisations", "/mentions-legales"]);
  });

  it("robots bloque le back-office et l’API, et pointe vers le plan du site", () => {
    const r = robots();
    const regle = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(regle.disallow).toEqual(["/admin", "/connexion", "/api/"]);
    expect(String(r.sitemap)).toMatch(/\/sitemap\.xml$/);
  });

  it("la fiche agence ne contient que des informations confirmées", () => {
    const f = ficheAgence();
    expect(f["@type"]).toBe("ProfessionalService");
    expect(f.email).toBe("contact@elyoncrea.com");
    expect(f.address.addressCountry).toBe("GA");
    expect(JSON.stringify(f)).not.toContain("À CONFIRMER");
  });
});
