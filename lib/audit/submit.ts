import type { AuditSubmission } from "./schema";

export const LIMITE_DEMANDES_PAR_HEURE = 5;

export type NouvelleDemande = {
  nom: string;
  email: string;
  entreprise: string;
  secteur: string;
  telephone: string;
  budget: string;
  besoins: string[];
  /** Slug de la formule choisie sur l'accueil, ou null. */
  formule: string | null;
  message: string | null;
  liens: string[];
  fichiers: string[];
  consentConfidentialite: true;
  consentMarketing: boolean;
  ipHash: string;
};

export type DemandeEmail = NouvelleDemande & { id: string; liensTelechargement: string[] };

export type AuditDeps = {
  maintenant(): Date;
  compterDemandesRecentes(ipHash: string, depuis: Date): Promise<number>;
  enregistrer(d: NouvelleDemande): Promise<{ id: string }>;
  liensFichiers(chemins: string[]): Promise<string[]>;
  envoyerNotification(d: DemandeEmail): Promise<void>;
  envoyerConfirmation(d: DemandeEmail): Promise<void>;
  noterEnvois(id: string, s: { notification: boolean; confirmation: boolean }): Promise<void>;
};

export type ResultatAudit =
  | { ok: true; id: string }
  | { ok: false; code: "trop_de_demandes" | "enregistrement_impossible" };

export async function soumettreAudit(data: AuditSubmission, ipHash: string, deps: AuditDeps): Promise<ResultatAudit> {
  const depuis = new Date(deps.maintenant().getTime() - 60 * 60 * 1000);

  let recentes: number;
  try {
    recentes = await deps.compterDemandesRecentes(ipHash, depuis);
  } catch (e) {
    console.error("[audit] comptage impossible", e);
    return { ok: false, code: "enregistrement_impossible" };
  }
  if (recentes >= LIMITE_DEMANDES_PAR_HEURE) return { ok: false, code: "trop_de_demandes" };

  const demande: NouvelleDemande = {
    nom: data.nom,
    email: data.email,
    entreprise: data.entreprise,
    secteur: data.secteur,
    telephone: data.telephone,
    budget: data.budget,
    besoins: data.besoins,
    formule: data.formule ?? null,
    message: data.message.trim() === "" ? null : data.message,
    liens: data.liens,
    fichiers: data.fichiers,
    consentConfidentialite: true,
    consentMarketing: data.consentMarketing,
    ipHash,
  };

  let id: string;
  try {
    ({ id } = await deps.enregistrer(demande));
  } catch (e) {
    console.error("[audit] enregistrement impossible", e);
    return { ok: false, code: "enregistrement_impossible" };
  }

  const liensTelechargement =
    demande.fichiers.length > 0 ? await deps.liensFichiers(demande.fichiers).catch(() => [] as string[]) : [];
  const email: DemandeEmail = { ...demande, id, liensTelechargement };

  const [notification, confirmation] = await Promise.allSettled([
    deps.envoyerNotification(email),
    deps.envoyerConfirmation(email),
  ]);
  const statut = { notification: notification.status === "fulfilled", confirmation: confirmation.status === "fulfilled" };
  if (!statut.notification || !statut.confirmation) {
    const raison = (r: PromiseSettledResult<void>) => (r.status === "rejected" ? String(r.reason?.message ?? r.reason) : "ok");
    console.error("[audit] envoi d'e-mail en échec", id, { notification: raison(notification), confirmation: raison(confirmation) });
  }
  await deps.noterEnvois(id, statut).catch((e) => console.error("[audit] statut e-mails non noté", e));

  return { ok: true, id };
}
