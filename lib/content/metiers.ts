/**
 * Range chaque réalisation dans l'un des métiers de l'agence, à partir de sa catégorie
 * (texte libre saisi dans Supabase, ex. « Site vitrine · BTP & logistique »).
 * Sert aux filtres de la page Réalisations : ils n'apparaissent qu'à partir de 2 métiers.
 */
export const METIERS = [
  "Branding & Print",
  "Marketing digital",
  "Web & Développement",
  "BTL & Activation",
  "Production vidéo",
  "Stratégie & Conseil",
] as const;

export const AUTRES = "Autres projets";

export type Metier = (typeof METIERS)[number] | typeof AUTRES;

const sansAccents = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Motifs sans accents : ils sont comparés à la catégorie débarrassée de ses accents.
// L'ordre compte : « Stratégie digitale » relève du conseil, « Logo et site » du branding.
const INDICES: [Metier, RegExp][] = [
  ["Production vidéo", /video|spot|film|documentaire|motion/],
  ["BTL & Activation", /btl|activation|evenement|terrain|stand/],
  ["Stratégie & Conseil", /strategi|conseil|audit|plan de com/],
  ["Branding & Print", /brand|logo|identit|charte|print|papeterie|impression|packaging/],
  ["Marketing digital", /digital|reseaux|social|community|ads\b|seo|campagne/],
  ["Web & Développement", /site|web|application|landing|e-commerce|plateforme/],
];

export function metierDe(categorie: string): Metier {
  const texte = sansAccents(categorie.trim());
  const exact = METIERS.find((m) => sansAccents(m) === texte);
  if (exact) return exact;
  return INDICES.find(([, motif]) => motif.test(texte))?.[0] ?? AUTRES;
}

/** Métiers représentés, dans l'ordre officiel (« Autres projets » en dernier). */
export function metiersPresents(categories: string[]): Metier[] {
  const presents = new Set(categories.map(metierDe));
  const ordre: Metier[] = [...METIERS, AUTRES];
  return ordre.filter((m) => presents.has(m));
}
