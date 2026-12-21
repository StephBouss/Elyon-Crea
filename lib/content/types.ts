export type Formule = {
  id: string;
  slug: string;
  nom: string;
  prix: number | null;
  prixMention: string | null;
  prixNote: string | null;
  prixBarre: number | null;
  accroche: string;
  description: string;
  avantages: string[];
  miseEnAvant: boolean;
  cta: string;
};

/** Sans configuration, les lectures renvoient null. */
export type Places = { total: number; restantes: number };

export type Realisation = {
  id: string;
  titre: string;
  client: string;
  categorie: string;
  resultat: string;
  description: string;
  imageUrl: string;
  /** Adresse du projet en ligne (ex. site livré), ouverte dans un nouvel onglet. */
  lien: string | null;
  /** Film à lire dans la carte (lien Supabase se terminant par .mp4). */
  video: string | null;
};

export type FaqItem = { id: string; question: string; reponse: string };

export type StackItem = { label: string; valeur: number };
