import "server-only";
import { unstable_cache } from "next/cache";
import { getFaq, getFormules, getPlaces, getRealisations } from "./queries";
import { STACK_ITEMS } from "./stack";
import type { Formule } from "./types";

// Chaque rubrique garde sa dernière lecture réussie si Supabase cesse de répondre.
// Une liste vide publiée est elle aussi une réponse valide à conserver.
const fraicheur = { revalidate: 60 };
const offresPubliees = unstable_cache(getFormules, ["accueil-formules"], fraicheur);
const placesPubliees = unstable_cache(getPlaces, ["accueil-places"], fraicheur);
const projetsPublies = unstable_cache(getRealisations, ["accueil-realisations"], fraicheur);
const questionsPubliees = unstable_cache(getFaq, ["accueil-faq"], fraicheur);

// Seule cette offre et son tarif ont été confirmés par l’agence.
// En cas de panne, le tarif est présenté comme indicatif et les places restent inconnues.
const envolDeReference: Formule = {
  id: "envol-360", slug: "envol-360", nom: "Envol 360°", prix: 500000, prixMention: null,
  prixNote: null, prixBarre: null, accroche: "La marque complète, clé en main.",
  description: "Une identité graphique et tous ses supports, du site vitrine au grand format.",
  avantages: STACK_ITEMS.map((item) => item.label), miseEnAvant: true, cta: "Demander les disponibilités",
};

export async function lireAccueil() {
  const [offres, places, projets, faq] = await Promise.allSettled([
    offresPubliees(), placesPubliees(), projetsPublies(), questionsPubliees(),
  ]);
  const lectures = { offres, places, projets, faq };
  const indisponibles = Object.entries(lectures).filter(([, r]) => r.status === "rejected").map(([nom]) => nom);
  if (indisponibles.length) console.warn("[accueil] Contenus indisponibles :", indisponibles.join(", "));

  return {
    // Une réponse vide est un choix de publication : elle ne réactive jamais une formule masquée.
    formules: offres.status === "fulfilled" ? offres.value : [envolDeReference],
    tarifIndicatif: offres.status === "rejected",
    places: places.status === "fulfilled" ? places.value : null,
    projets: projets.status === "fulfilled" ? projets.value : [],
    faq: faq.status === "fulfilled" ? faq.value : [],
  };
}
