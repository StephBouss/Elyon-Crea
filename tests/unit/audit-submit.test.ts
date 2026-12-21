import { describe, expect, it, vi } from "vitest";
import { LIMITE_DEMANDES_PAR_HEURE, soumettreAudit, type AuditDeps } from "@/lib/audit/submit";
import type { AuditSubmission } from "@/lib/audit/schema";

const data: AuditSubmission = {
  nom: "Awa", email: "awa@exemple.ga", entreprise: "Boutique Awa", secteur: "Commerce & Distribution",
  telephone: "077123456", budget: "500k-2m", besoins: ["identite"], message: "", liens: [],
  consentConfidentialite: true, consentMarketing: true, website: "", uploadId: null, fichiers: [],
};

function deps(over: Partial<AuditDeps> = {}): AuditDeps {
  return {
    maintenant: () => new Date("2026-11-21T10:00:00Z"),
    compterDemandesRecentes: vi.fn().mockResolvedValue(0),
    enregistrer: vi.fn().mockResolvedValue({ id: "d1" }),
    liensFichiers: vi.fn().mockResolvedValue([]),
    envoyerNotification: vi.fn().mockResolvedValue(undefined),
    envoyerConfirmation: vi.fn().mockResolvedValue(undefined),
    noterEnvois: vi.fn().mockResolvedValue(undefined),
    ...over,
  };
}

describe("soumettreAudit", () => {
  it("enregistre, envoie les 2 e-mails et note le succès", async () => {
    const d = deps();
    expect(await soumettreAudit(data, "h", d)).toEqual({ ok: true, id: "d1" });
    expect(d.enregistrer).toHaveBeenCalledWith(expect.objectContaining({ email: "awa@exemple.ga", ipHash: "h", message: null }));
    expect(d.envoyerNotification).toHaveBeenCalledOnce();
    expect(d.envoyerConfirmation).toHaveBeenCalledOnce();
    expect(d.noterEnvois).toHaveBeenCalledWith("d1", { notification: true, confirmation: true });
  });

  it("compte les demandes de la dernière heure", async () => {
    const d = deps();
    await soumettreAudit(data, "h", d);
    expect(d.compterDemandesRecentes).toHaveBeenCalledWith("h", new Date("2026-11-21T09:00:00Z"));
  });

  it("bloque au-delà de la limite horaire sans rien enregistrer", async () => {
    const d = deps({ compterDemandesRecentes: vi.fn().mockResolvedValue(LIMITE_DEMANDES_PAR_HEURE) });
    expect(await soumettreAudit(data, "h", d)).toEqual({ ok: false, code: "trop_de_demandes" });
    expect(d.enregistrer).not.toHaveBeenCalled();
  });

  it("signale l'échec d'enregistrement sans envoyer d'e-mail", async () => {
    const d = deps({ enregistrer: vi.fn().mockRejectedValue(new Error("db down")) });
    expect(await soumettreAudit(data, "h", d)).toEqual({ ok: false, code: "enregistrement_impossible" });
    expect(d.envoyerNotification).not.toHaveBeenCalled();
  });

  it("signale l'échec si le comptage anti-spam est impossible", async () => {
    const d = deps({ compterDemandesRecentes: vi.fn().mockRejectedValue(new Error("db down")) });
    expect(await soumettreAudit(data, "h", d)).toEqual({ ok: false, code: "enregistrement_impossible" });
  });

  it("reste un succès si un e-mail échoue, et le note", async () => {
    const d = deps({ envoyerConfirmation: vi.fn().mockRejectedValue(new Error("resend")) });
    expect(await soumettreAudit(data, "h", d)).toEqual({ ok: true, id: "d1" });
    expect(d.noterEnvois).toHaveBeenCalledWith("d1", { notification: true, confirmation: false });
  });

  it("joint les liens de téléchargement des fichiers à la notification", async () => {
    const d = deps({ liensFichiers: vi.fn().mockResolvedValue(["https://signe/1"]) });
    const avecFichiers = { ...data, uploadId: "u", fichiers: ["u/1-logo.png"] };
    await soumettreAudit(avecFichiers, "h", d);
    expect(d.liensFichiers).toHaveBeenCalledWith(["u/1-logo.png"]);
    expect(d.envoyerNotification).toHaveBeenCalledWith(expect.objectContaining({ liensTelechargement: ["https://signe/1"] }));
  });

  it("envoie quand même la notification si les liens signés échouent", async () => {
    const d = deps({ liensFichiers: vi.fn().mockRejectedValue(new Error("storage")) });
    const avecFichiers = { ...data, uploadId: "u", fichiers: ["u/1-logo.png"] };
    expect(await soumettreAudit(avecFichiers, "h", d)).toEqual({ ok: true, id: "d1" });
    expect(d.envoyerNotification).toHaveBeenCalledWith(expect.objectContaining({ liensTelechargement: [] }));
  });

  it("reste un succès si le statut des e-mails ne peut pas être noté", async () => {
    const d = deps({ noterEnvois: vi.fn().mockRejectedValue(new Error("db")) });
    expect(await soumettreAudit(data, "h", d)).toEqual({ ok: true, id: "d1" });
  });
});

describe("soumettreAudit — formule choisie", () => {
  it("enregistre la formule choisie avec la demande", async () => {
    const d = deps();
    await soumettreAudit({ ...data, formule: "envol-web" }, "h", d);
    expect(d.enregistrer).toHaveBeenCalledWith(expect.objectContaining({ formule: "envol-web" }));
  });
  it("enregistre null quand aucune formule n'est choisie", async () => {
    const d = deps();
    await soumettreAudit(data, "h", d);
    expect(d.enregistrer).toHaveBeenCalledWith(expect.objectContaining({ formule: null }));
  });
});
