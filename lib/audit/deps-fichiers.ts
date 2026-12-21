import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { EnvoisDeps } from "./envois";
import type { FichierStocke, PurgeDeps } from "./orphelins";

const BUCKET = "audit-fichiers";
const PAGE = 1000;

export function creerDepsEnvois(): EnvoisDeps {
  const supabase = createSupabaseAdminClient();
  return {
    maintenant: () => new Date(),
    nouvelId: () => crypto.randomUUID(),

    async compterUrlsRecentes(ipHash, depuis) {
      const { data, error } = await supabase
        .from("envois_audit")
        .select("nb_urls")
        .eq("ip_hash", ipHash)
        .gte("created_at", depuis.toISOString());
      if (error) throw new Error(error.message);
      return data.reduce((total, ligne) => total + ligne.nb_urls, 0);
    },

    async enregistrerEnvoi({ uploadId, ipHash, nbUrls }) {
      const { error } = await supabase.from("envois_audit").insert({ upload_id: uploadId, ip_hash: ipHash, nb_urls: nbUrls });
      if (error) throw new Error(error.message);
    },

    async creerUrlSignee(chemin) {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(chemin);
      if (error) throw new Error(error.message);
      return data.token;
    },
  };
}

export function creerDepsPurge(): PurgeDeps {
  const supabase = createSupabaseAdminClient();
  const stockage = supabase.storage.from(BUCKET);

  /** Liste un dossier du bucket page par page (les dossiers ont un `id` nul). */
  async function lister(dossier: string) {
    const elements: { name: string; id: string | null; created_at: string | null }[] = [];
    for (let offset = 0; ; offset += PAGE) {
      const { data, error } = await stockage.list(dossier, { limit: PAGE, offset, sortBy: { column: "name", order: "asc" } });
      if (error) throw new Error(error.message);
      elements.push(...data);
      if (data.length < PAGE) return elements;
    }
  }

  return {
    maintenant: () => new Date(),

    // Rangement : <uploadId>/<n>-<nom>. On parcourt chaque dossier d'envoi.
    async listerFichiers() {
      const fichiers: FichierStocke[] = [];
      for (const dossier of (await lister("")).filter((e) => e.id === null)) {
        for (const f of await lister(dossier.name)) {
          if (f.id === null) continue;
          fichiers.push({ chemin: `${dossier.name}/${f.name}`, creeLe: f.created_at ? new Date(f.created_at) : null });
        }
      }
      return fichiers;
    },

    async cheminsRattaches() {
      const chemins: string[] = [];
      for (let debut = 0; ; debut += PAGE) {
        const { data, error } = await supabase
          .from("demandes_audit")
          .select("fichiers")
          .order("created_at", { ascending: true })
          .range(debut, debut + PAGE - 1);
        if (error) throw new Error(error.message);
        for (const ligne of data) chemins.push(...ligne.fichiers);
        if (data.length < PAGE) return chemins;
      }
    },

    async supprimer(chemins) {
      const { error } = await stockage.remove(chemins);
      if (error) throw new Error(error.message);
    },

    async oublierEnvoisAnciens(avant) {
      const { error } = await supabase.from("envois_audit").delete().lt("created_at", avant.toISOString());
      if (error) throw new Error(error.message);
    },
  };
}
