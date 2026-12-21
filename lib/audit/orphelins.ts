import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Fichiers joints envoyés mais jamais rattachés à une demande d'audit (formulaire abandonné,
 * envoi refusé…) : supprimés après 24 h par la tâche planifiée `/api/cron/purge-fichiers`.
 * Un fichier est « rattaché » quand son chemin figure dans `demandes_audit.fichiers`.
 */
export const DELAI_ORPHELIN_MS = 24 * 60 * 60 * 1000;
const TAILLE_LOT = 100;

export type FichierStocke = { chemin: string; creeLe: Date | null };

export function selectionnerOrphelins(
  fichiers: FichierStocke[],
  cheminsRattaches: Iterable<string>,
  maintenant: Date,
  delai = DELAI_ORPHELIN_MS,
): string[] {
  const rattaches = new Set(cheminsRattaches);
  const limite = maintenant.getTime() - delai;
  return fichiers
    .filter((f) => !rattaches.has(f.chemin) && f.creeLe !== null && f.creeLe.getTime() <= limite)
    .map((f) => f.chemin);
}

export type PurgeDeps = {
  maintenant(): Date;
  listerFichiers(): Promise<FichierStocke[]>;
  cheminsRattaches(): Promise<string[]>;
  supprimer(chemins: string[]): Promise<void>;
  /** Les traces d'envoi ne servent qu'à la limite horaire : inutile de les garder au-delà. */
  oublierEnvoisAnciens(avant: Date): Promise<void>;
};

export async function purgerOrphelins(deps: PurgeDeps): Promise<{ supprimes: number }> {
  const maintenant = deps.maintenant();
  const [fichiers, rattaches] = await Promise.all([deps.listerFichiers(), deps.cheminsRattaches()]);
  const orphelins = selectionnerOrphelins(fichiers, rattaches, maintenant);
  for (let i = 0; i < orphelins.length; i += TAILLE_LOT) {
    await deps.supprimer(orphelins.slice(i, i + TAILLE_LOT));
  }
  await deps.oublierEnvoisAnciens(new Date(maintenant.getTime() - DELAI_ORPHELIN_MS));
  return { supprimes: orphelins.length };
}

/** Vérifie l'en-tête `Authorization: Bearer <CRON_SECRET>` envoyé par Vercel Cron (comparaison à temps constant). */
export function autorisationCronValide(entete: string | null, secret: string | undefined): boolean {
  if (!secret || !entete) return false;
  const empreinte = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(empreinte(entete), empreinte(`Bearer ${secret}`));
}
