import { cheminFichier, type UploadRequest } from "./schema";

/** Au plus 10 URL d'envoi de fichiers par heure et par IP (anonymisée). */
export const LIMITE_URLS_PAR_HEURE = 10;

/** Vrai si `demandees` URL peuvent encore être créées après `dejaCreees` dans l'heure. */
export function verifierLimiteEnvois(dejaCreees: number, demandees: number, limite = LIMITE_URLS_PAR_HEURE): boolean {
  return dejaCreees + demandees <= limite;
}

export type EnvoisDeps = {
  maintenant(): Date;
  nouvelId(): string;
  /** Nombre d'URL déjà créées pour cette IP depuis `depuis`. */
  compterUrlsRecentes(ipHash: string, depuis: Date): Promise<number>;
  enregistrerEnvoi(e: { uploadId: string; ipHash: string; nbUrls: number }): Promise<void>;
  /** Crée l'URL signée d'envoi et renvoie son jeton. */
  creerUrlSignee(chemin: string): Promise<string>;
};

export type ResultatEnvois =
  | { ok: true; uploadId: string; uploads: { path: string; token: string }[] }
  | { ok: false; code: "trop_de_demandes" | "indisponible" };

export async function preparerEnvois(
  fichiers: UploadRequest["fichiers"],
  ipHash: string,
  deps: EnvoisDeps,
): Promise<ResultatEnvois> {
  const depuis = new Date(deps.maintenant().getTime() - 60 * 60 * 1000);
  try {
    const dejaCreees = await deps.compterUrlsRecentes(ipHash, depuis);
    if (!verifierLimiteEnvois(dejaCreees, fichiers.length)) return { ok: false, code: "trop_de_demandes" };

    const uploadId = deps.nouvelId();
    // Enregistré avant de créer les URL : sans trace, la limite ne pourrait plus être comptée.
    await deps.enregistrerEnvoi({ uploadId, ipHash, nbUrls: fichiers.length });

    const uploads: { path: string; token: string }[] = [];
    for (const [i, f] of fichiers.entries()) {
      const path = cheminFichier(uploadId, i, f.nom);
      uploads.push({ path, token: await deps.creerUrlSignee(path) });
    }
    return { ok: true, uploadId, uploads };
  } catch (e) {
    console.error("[audit] URL d'envoi impossible", e instanceof Error ? e.message : e);
    return { ok: false, code: "indisponible" };
  }
}
