import { describe, expect, it } from "vitest";
import { metierDe, metiersPresents } from "@/lib/content/metiers";

describe("métiers des réalisations", () => {
  it("range les 4 sites livrés dans Web & Développement", () => {
    for (const categorie of ["Site vitrine · BTP & logistique", "Site immobilier · Catalogue de biens",
      "Application web · Finances personnelles", "Site associatif"]) {
      expect(metierDe(categorie)).toBe("Web & Développement");
    }
  });

  it("reconnaît le nom exact d'un métier, accents et majuscules compris", () => {
    expect(metierDe("Marketing Digital")).toBe("Marketing digital");
    expect(metierDe("Production Vidéo")).toBe("Production vidéo");
    expect(metierDe("BTL & Activation")).toBe("BTL & Activation");
  });

  it("devine le métier à partir des mots de la catégorie", () => {
    expect(metierDe("Logo et charte graphique")).toBe("Branding & Print");
    expect(metierDe("Spot TV 30 secondes")).toBe("Production vidéo");
    expect(metierDe("Campagne réseaux sociaux")).toBe("Marketing digital");
    expect(metierDe("Stratégie digitale")).toBe("Stratégie & Conseil");
    expect(metierDe("Évènement de lancement")).toBe("BTL & Activation");
  });

  it("classe le reste dans « Autres projets »", () => {
    expect(metierDe("Divers")).toBe("Autres projets");
  });

  it("liste les métiers présents sans doublon, dans l'ordre officiel", () => {
    expect(metiersPresents(["Site vitrine", "Site associatif"])).toEqual(["Web & Développement"]);
    expect(metiersPresents(["Divers", "Site vitrine", "Logo"])).toEqual(["Branding & Print", "Web & Développement", "Autres projets"]);
    expect(metiersPresents([])).toEqual([]);
  });
});
