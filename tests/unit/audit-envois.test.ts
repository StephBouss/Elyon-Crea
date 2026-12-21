import { describe, expect, it, vi } from "vitest";
import {
  LIMITE_URLS_PAR_HEURE, preparerEnvois, verifierLimiteEnvois, type EnvoisDeps,
} from "@/lib/audit/envois";

describe("verifierLimiteEnvois", () => {
  it("autorise tant que le total reste sous 10 URL par heure", () => {
    expect(LIMITE_URLS_PAR_HEURE).toBe(10);
    expect(verifierLimiteEnvois(0, 5)).toBe(true);
    expect(verifierLimiteEnvois(5, 5)).toBe(true);
    expect(verifierLimiteEnvois(9, 1)).toBe(true);
  });
  it("refuse dès que la demande ferait dépasser 10", () => {
    expect(verifierLimiteEnvois(10, 1)).toBe(false);
    expect(verifierLimiteEnvois(6, 5)).toBe(false);
    expect(verifierLimiteEnvois(0, 11)).toBe(false);
  });
});

const UPLOAD_ID = "3f1c2b9e-8a4d-4c7b-9f0e-1a2b3c4d5e6f";
const fichiers = [
  { nom: "Logo final.PNG", taille: 1000, type: "image/png" as const },
  { nom: "brochure.pdf", taille: 2000, type: "application/pdf" as const },
];

function deps(over: Partial<EnvoisDeps> = {}): EnvoisDeps {
  return {
    maintenant: () => new Date("2026-12-21T10:00:00Z"),
    nouvelId: () => UPLOAD_ID,
    compterUrlsRecentes: vi.fn().mockResolvedValue(0),
    enregistrerEnvoi: vi.fn().mockResolvedValue(undefined),
    creerUrlSignee: vi.fn(async (chemin: string) => `jeton:${chemin}`),
    ...over,
  };
}

describe("preparerEnvois", () => {
  it("compte les URL de la dernière heure pour cette IP, enregistre l'envoi puis crée les URL", async () => {
    const d = deps();
    const r = await preparerEnvois(fichiers, "h", d);
    expect(d.compterUrlsRecentes).toHaveBeenCalledWith("h", new Date("2026-12-21T09:00:00Z"));
    expect(d.enregistrerEnvoi).toHaveBeenCalledWith({ uploadId: UPLOAD_ID, ipHash: "h", nbUrls: 2 });
    expect(r).toEqual({
      ok: true,
      uploadId: UPLOAD_ID,
      uploads: [
        { path: `${UPLOAD_ID}/1-logo-final.png`, token: `jeton:${UPLOAD_ID}/1-logo-final.png` },
        { path: `${UPLOAD_ID}/2-brochure.pdf`, token: `jeton:${UPLOAD_ID}/2-brochure.pdf` },
      ],
    });
  });

  it("refuse au-delà de la limite sans rien enregistrer ni créer", async () => {
    const d = deps({ compterUrlsRecentes: vi.fn().mockResolvedValue(9) });
    expect(await preparerEnvois(fichiers, "h", d)).toEqual({ ok: false, code: "trop_de_demandes" });
    expect(d.enregistrerEnvoi).not.toHaveBeenCalled();
    expect(d.creerUrlSignee).not.toHaveBeenCalled();
  });

  it("refuse (sans créer d'URL) si le comptage est impossible", async () => {
    const d = deps({ compterUrlsRecentes: vi.fn().mockRejectedValue(new Error("db down")) });
    expect(await preparerEnvois(fichiers, "h", d)).toEqual({ ok: false, code: "indisponible" });
    expect(d.creerUrlSignee).not.toHaveBeenCalled();
  });

  it("refuse si l'envoi ne peut pas être enregistré (la limite ne serait plus comptée)", async () => {
    const d = deps({ enregistrerEnvoi: vi.fn().mockRejectedValue(new Error("db down")) });
    expect(await preparerEnvois(fichiers, "h", d)).toEqual({ ok: false, code: "indisponible" });
    expect(d.creerUrlSignee).not.toHaveBeenCalled();
  });

  it("signale l'échec de création d'une URL", async () => {
    const d = deps({ creerUrlSignee: vi.fn().mockRejectedValue(new Error("storage down")) });
    expect(await preparerEnvois(fichiers, "h", d)).toEqual({ ok: false, code: "indisponible" });
  });
});
