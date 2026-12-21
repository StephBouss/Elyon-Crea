import "server-only";
import { unstable_cache } from "next/cache";
import { getRealisations } from "./queries";
import type { Realisation } from "./types";

// Garde la dernière lecture réussie si Supabase cesse de répondre (même principe que l'accueil).
const projetsPublies = unstable_cache(() => getRealisations(), ["page-realisations"], { revalidate: 60 });

export async function lireRealisations(): Promise<{ projets: Realisation[]; indisponible: boolean }> {
  try {
    return { projets: await projetsPublies(), indisponible: false };
  } catch (erreur) {
    console.warn("[realisations] Projets indisponibles :", erreur);
    return { projets: [], indisponible: true };
  }
}
