/** Erreur renvoyée par Supabase / PostgREST (forme minimale). */
export type ErreurSupabase = { code?: string; message?: string } | null;

/** La table n'existe pas encore (migration non appliquée) : Postgres 42P01 ou PostgREST PGRST205. */
export function tableAbsente(erreur: ErreurSupabase): boolean {
  return erreur?.code === "42P01" || erreur?.code === "PGRST205";
}

/** La colonne n'existe pas encore (migration non appliquée) : Postgres 42703 ou PostgREST PGRST204. */
export function colonneAbsente(erreur: ErreurSupabase): boolean {
  return erreur?.code === "42703" || erreur?.code === "PGRST204";
}

/**
 * Insère la ligne complète ; si la colonne `formule` n'existe pas encore, réessaie une fois sans elle.
 * Toute autre erreur est renvoyée telle quelle.
 */
export async function insererAvecRepliFormule<T extends { formule?: unknown }, R extends { error: ErreurSupabase }>(
  ligne: T,
  inserer: (ligne: Omit<T, "formule"> | T) => PromiseLike<R>,
): Promise<R> {
  const resultat = await inserer(ligne);
  if (!("formule" in ligne) || !colonneAbsente(resultat.error)) return resultat;
  console.warn("[audit] colonne « formule » absente : migration 20261221000002 non appliquée, enregistrement sans formule.");
  const { formule: _formule, ...sansFormule } = ligne;
  void _formule;
  return inserer(sansFormule);
}

const AVERTISSEMENT_TABLE = "[audit] table « envois_audit » absente : migration non appliquée, envoi de fichiers sans limite.";

/** Total d'URL déjà créées ; 0 (donc pas de limite) si la table n'existe pas encore. */
export function totalUrlsOuRepli(r: { data: { nb_urls: number }[] | null; error: ErreurSupabase }): number {
  if (r.error) {
    if (tableAbsente(r.error)) {
      console.warn(AVERTISSEMENT_TABLE);
      return 0;
    }
    throw new Error(r.error.message);
  }
  return (r.data ?? []).reduce((total, ligne) => total + ligne.nb_urls, 0);
}

/** Ignore l'erreur si la table n'existe pas encore ; toute autre erreur est levée. */
export function verifierEnregistrementEnvoi(erreur: ErreurSupabase): void {
  if (!erreur) return;
  if (tableAbsente(erreur)) {
    console.warn(AVERTISSEMENT_TABLE);
    return;
  }
  throw new Error(erreur.message);
}
