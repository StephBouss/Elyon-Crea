import { describe, expect, it } from "vitest";
import {
  auditFormSchema, auditSubmissionSchema, cheminFichier, formuleDepuisParam, libelleBesoin, nomFormule,
  uploadRequestSchema, FICHIER_TAILLE_MAX,
} from "@/lib/audit/schema";

const valide = {
  nom: "Awa Ndong",
  email: "awa@exemple.ga",
  entreprise: "Boutique Awa",
  secteur: "Commerce & Distribution",
  telephone: "+241 77 12 34 56",
  budget: "500k-2m",
  besoins: ["identite"],
  message: "",
  liens: [],
  consentConfidentialite: true,
  consentMarketing: false,
  website: "",
};

const erreurs = (r: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((r.error?.issues ?? []).map((i) => [i.path.join("."), i.message]));

describe("auditFormSchema", () => {
  it("accepte une demande complète", () => {
    expect(auditFormSchema.safeParse(valide).success).toBe(true);
  });
  it("exige la politique de confidentialité", () => {
    const r = auditFormSchema.safeParse({ ...valide, consentConfidentialite: false });
    expect(erreurs(r).consentConfidentialite).toBe("Vous devez accepter la politique de confidentialité.");
  });
  it("le consentement marketing reste facultatif", () => {
    expect(auditFormSchema.safeParse({ ...valide, consentMarketing: true }).success).toBe(true);
  });
  it("refuse un e-mail invalide", () => {
    expect(erreurs(auditFormSchema.safeParse({ ...valide, email: "awa@" })).email).toBe("Adresse e-mail invalide.");
  });
  it("refuse un téléphone trop court ou avec des lettres", () => {
    expect(erreurs(auditFormSchema.safeParse({ ...valide, telephone: "1234" })).telephone).toBe("Numéro de téléphone invalide.");
    expect(erreurs(auditFormSchema.safeParse({ ...valide, telephone: "07 AB 12 34" })).telephone).toBe("Numéro de téléphone invalide.");
  });
  it("accepte les formats gabonais courants", () => {
    for (const telephone of ["077123456", "+24177123456", "00241 77 12 34 56", "06-12-34-56-78"]) {
      expect(auditFormSchema.safeParse({ ...valide, telephone }).success, telephone).toBe(true);
    }
  });
  it("exige au moins un besoin", () => {
    expect(erreurs(auditFormSchema.safeParse({ ...valide, besoins: [] })).besoins).toBe("Cochez au moins un besoin.");
  });
  it("refuse un secteur inconnu", () => {
    expect(auditFormSchema.safeParse({ ...valide, secteur: "Pirate" }).success).toBe(false);
  });
  it("limite les liens à 3 et exige des URL", () => {
    expect(auditFormSchema.safeParse({ ...valide, liens: ["https://a.ga", "https://b.ga", "https://c.ga", "https://d.ga"] }).success).toBe(false);
    expect(erreurs(auditFormSchema.safeParse({ ...valide, liens: ["pas un lien"] }))["liens.0"]).toBe("Lien invalide (il doit commencer par https://).");
  });
  it("refuse les liens qui ne sont pas des pages web", () => {
    for (const lien of ["javascript:alert(1)", "data:text/html,x", "ftp://exemple.ga"]) {
      expect(auditFormSchema.safeParse({ ...valide, liens: [lien] }).success, lien).toBe(false);
    }
    expect(auditFormSchema.safeParse({ ...valide, liens: ["http://exemple.ga"] }).success).toBe(true);
  });
  it("retire les espaces autour de l’e-mail", () => {
    const r = auditFormSchema.safeParse({ ...valide, email: "  awa@exemple.ga " });
    expect(r.success && r.data.email).toBe("awa@exemple.ga");
  });
  it("limite le message à 2 000 caractères", () => {
    expect(auditFormSchema.safeParse({ ...valide, message: "a".repeat(2001) }).success).toBe(false);
  });
});

describe("uploadRequestSchema", () => {
  const fichier = { nom: "logo.png", taille: 1000, type: "image/png" };
  it("accepte jusqu'à 5 fichiers valides", () => {
    expect(uploadRequestSchema.safeParse({ fichiers: Array(5).fill(fichier) }).success).toBe(true);
  });
  it("refuse 6 fichiers", () => {
    expect(uploadRequestSchema.safeParse({ fichiers: Array(6).fill(fichier) }).success).toBe(false);
  });
  it("refuse un fichier de plus de 10 Mo", () => {
    expect(uploadRequestSchema.safeParse({ fichiers: [{ ...fichier, taille: FICHIER_TAILLE_MAX + 1 }] }).success).toBe(false);
  });
  it("refuse un type non autorisé", () => {
    expect(uploadRequestSchema.safeParse({ fichiers: [{ ...fichier, type: "application/zip" }] }).success).toBe(false);
  });
});

describe("auditSubmissionSchema", () => {
  const uploadId = "3f1c2b9e-8a4d-4c7b-9f0e-1a2b3c4d5e6f";
  it("accepte des fichiers rangés dans le dossier de l'envoi", () => {
    expect(auditSubmissionSchema.safeParse({ ...valide, uploadId, fichiers: [`${uploadId}/1-logo.png`] }).success).toBe(true);
  });
  it("accepte une demande sans fichier", () => {
    expect(auditSubmissionSchema.safeParse({ ...valide, uploadId: null, fichiers: [] }).success).toBe(true);
  });
  it("refuse un chemin hors du dossier de l'envoi", () => {
    expect(auditSubmissionSchema.safeParse({ ...valide, uploadId, fichiers: ["autre/1-logo.png"] }).success).toBe(false);
    expect(auditSubmissionSchema.safeParse({ ...valide, uploadId, fichiers: [`${uploadId}/../x.png`] }).success).toBe(false);
  });
  it("refuse des fichiers sans uploadId", () => {
    expect(auditSubmissionSchema.safeParse({ ...valide, uploadId: null, fichiers: ["x/1.png"] }).success).toBe(false);
  });
});

describe("cheminFichier", () => {
  it("nettoie le nom (accents, espaces, majuscules)", () => {
    expect(cheminFichier("abc", 0, "Mon Logo Été.PNG")).toBe("abc/1-mon-logo-ete.png");
  });
  it("gère les noms sans extension ou vides", () => {
    expect(cheminFichier("abc", 2, "document")).toBe("abc/3-document");
    expect(cheminFichier("abc", 0, "###.pdf")).toBe("abc/1-fichier.pdf");
  });
});

describe("nouveaux besoins", () => {
  it("propose « Site vitrine / landing page » et « Intelligence artificielle (IA) »", () => {
    expect(libelleBesoin("site-vitrine")).toBe("Site vitrine / landing page");
    expect(libelleBesoin("ia")).toBe("Intelligence artificielle (IA)");
  });
  it("les accepte côté formulaire et côté serveur", () => {
    const besoins = ["site-vitrine", "ia"];
    expect(auditFormSchema.safeParse({ ...valide, besoins }).success).toBe(true);
    expect(auditSubmissionSchema.safeParse({ ...valide, besoins, uploadId: null, fichiers: [] }).success).toBe(true);
  });
});

describe("formule choisie", () => {
  it("reconnaît les formules publiées et leur nom", () => {
    expect(formuleDepuisParam("envol-decouverte")).toBe("envol-decouverte");
    expect(formuleDepuisParam("envol-web")).toBe("envol-web");
    expect(formuleDepuisParam("envol-360")).toBe("envol-360");
    expect(nomFormule("envol-web")).toBe("Envol Web");
    expect(nomFormule("envol-360")).toBe("Envol 360°");
    expect(nomFormule("envol-decouverte")).toBe("Envol Découverte");
  });
  it("ignore un paramètre absent, inconnu ou répété", () => {
    expect(formuleDepuisParam(null)).toBeNull();
    expect(formuleDepuisParam(undefined)).toBeNull();
    expect(formuleDepuisParam("")).toBeNull();
    expect(formuleDepuisParam("pirate")).toBeNull();
    expect(formuleDepuisParam("ENVOL-WEB")).toBeNull();
    expect(formuleDepuisParam(["envol-web", "envol-360"])).toBeNull();
  });
  it("est facultative et transmise au serveur", () => {
    expect(auditSubmissionSchema.safeParse({ ...valide, uploadId: null, fichiers: [] }).success).toBe(true);
    const r = auditSubmissionSchema.safeParse({ ...valide, formule: "envol-web", uploadId: null, fichiers: [] });
    expect(r.success && r.data.formule).toBe("envol-web");
  });
  it("une formule inconnue envoyée au serveur est ignorée sans bloquer la demande", () => {
    const r = auditSubmissionSchema.safeParse({ ...valide, formule: "<script>", uploadId: null, fichiers: [] });
    expect(r.success).toBe(true);
    expect(r.success && r.data.formule).toBeNull();
  });
});
