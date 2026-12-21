import { z } from "zod";

// Sans compilation à la volée : Zod sonde sinon `new Function`, que la CSP du site interdit (violation signalée).
z.config({ jitless: true });

/** Liste provisoire — à valider par Steph (tâche 30). */
export const SECTEURS = [
  "Banque & Finance",
  "Télécoms & Technologies",
  "Énergie, Mines & Industrie",
  "Commerce & Distribution",
  "Mode, Beauté & Bien-être",
  "Restauration & Hôtellerie",
  "Santé",
  "Éducation & Formation",
  "BTP & Immobilier",
  "Institution publique",
  "ONG & Association",
  "Autre",
] as const;

export const BUDGETS = [
  { value: "moins-500k", label: "Moins de 500 000 FCFA" },
  { value: "500k-2m", label: "500 000 – 2 000 000 FCFA" },
  { value: "plus-2m", label: "Plus de 2 000 000 FCFA" },
] as const;

export const BESOINS = [
  { value: "identite", label: "Refondre mon identité visuelle" },
  { value: "visibilite", label: "Augmenter ma visibilité en ligne (SEO/réseaux)" },
  { value: "ecommerce", label: "Créer un site e-commerce" },
  { value: "video", label: "Produire des vidéos / contenu" },
  { value: "audit-marketing", label: "Auditer ma stratégie marketing" },
  { value: "evenement", label: "Organiser un événement / activation" },
  { value: "site-vitrine", label: "Site vitrine / landing page" },
  { value: "ia", label: "Intelligence artificielle (IA)" },
] as const;

/** Formules de l'accueil (slugs de la table `formules`) : celle choisie arrive par `?formule=<slug>`. */
export const FORMULES = [
  { slug: "envol-decouverte", nom: "Envol Découverte" },
  { slug: "envol-web", nom: "Envol Web" },
  { slug: "envol-360", nom: "Envol 360°" },
  { slug: "envol-signature", nom: "Envol Signature" },
] as const;
export type FormuleSlug = (typeof FORMULES)[number]["slug"];
const FORMULE_SLUGS = FORMULES.map((f) => f.slug) as [FormuleSlug, ...FormuleSlug[]];

/** Slug connu lu dans l'adresse, sinon null (un paramètre inconnu est ignoré sans message). */
export function formuleDepuisParam(valeur: string | string[] | null | undefined): FormuleSlug | null {
  return typeof valeur === "string" && (FORMULE_SLUGS as string[]).includes(valeur) ? (valeur as FormuleSlug) : null;
}
export const nomFormule = (slug: FormuleSlug) => FORMULES.find((f) => f.slug === slug)?.nom ?? slug;

export const FICHIERS_MAX = 5;
export const FICHIER_TAILLE_MAX = 10 * 1024 * 1024;
export const TYPES_FICHIERS = ["image/png", "image/jpeg", "image/webp", "application/pdf"] as const;
export const LIENS_MAX = 3;

const BUDGET_VALUES = BUDGETS.map((b) => b.value) as [string, ...string[]];
const BESOIN_VALUES = BESOINS.map((b) => b.value) as [string, ...string[]];

export const libelleBudget = (v: string) => BUDGETS.find((b) => b.value === v)?.label ?? v;
export const libelleBesoin = (v: string) => BESOINS.find((b) => b.value === v)?.label ?? v;

function telephoneValide(v: string): boolean {
  if (!/^\+?[\d\s().-]+$/.test(v)) return false;
  const chiffres = v.replace(/\D/g, "").length;
  return chiffres >= 8 && chiffres <= 15;
}

const MESSAGE_LIEN = "Lien invalide (il doit commencer par https://).";

export const auditFormSchema = z.object({
  nom: z.string().trim().min(2, "Indiquez votre nom.").max(100, "100 caractères maximum."),
  email: z.string().trim().max(200).pipe(z.email({ message: "Adresse e-mail invalide." })),
  entreprise: z.string().trim().min(2, "Indiquez le nom de votre entreprise.").max(120, "120 caractères maximum."),
  secteur: z.enum(SECTEURS, { message: "Choisissez un secteur." }),
  telephone: z.string().trim().refine(telephoneValide, "Numéro de téléphone invalide."),
  budget: z.enum(BUDGET_VALUES, { message: "Choisissez une tranche de budget." }),
  besoins: z.array(z.enum(BESOIN_VALUES)).min(1, "Cochez au moins un besoin."),
  message: z.string().trim().max(2000, "2 000 caractères maximum."),
  // Pages web uniquement : ces liens sont cliquables dans l'e-mail envoyé à l'équipe.
  liens: z
    .array(z.string().trim().max(500, MESSAGE_LIEN).pipe(z.url({ protocol: /^https?$/, message: MESSAGE_LIEN })))
    .max(LIENS_MAX, `${LIENS_MAX} liens maximum.`),
  consentConfidentialite: z.literal(true, { message: "Vous devez accepter la politique de confidentialité." }),
  consentMarketing: z.boolean(),
  /** Formule choisie sur l'accueil : facultative, et une valeur inconnue devient null sans bloquer la demande. */
  formule: z.enum(FORMULE_SLUGS).nullable().optional().catch(null),
  /** Piège à robots : champ invisible qui doit rester vide. */
  website: z.string().max(200).optional(),
});
export type AuditFormValues = z.infer<typeof auditFormSchema>;

export const fichierMetaSchema = z.object({
  nom: z.string().min(1).max(200),
  taille: z.number().int().positive().max(FICHIER_TAILLE_MAX, "10 Mo maximum par fichier."),
  type: z.enum(TYPES_FICHIERS, { message: "Formats acceptés : PNG, JPG, WebP ou PDF." }),
});
export const uploadRequestSchema = z.object({
  fichiers: z.array(fichierMetaSchema).min(1).max(FICHIERS_MAX, `${FICHIERS_MAX} fichiers maximum.`),
});
export type UploadRequest = z.infer<typeof uploadRequestSchema>;

export const auditSubmissionSchema = auditFormSchema
  .extend({
    uploadId: z.uuid().nullable(),
    fichiers: z.array(z.string().max(300)).max(FICHIERS_MAX),
  })
  .superRefine((v, ctx) => {
    const invalide = v.fichiers.some(
      (p) => !v.uploadId || !p.startsWith(`${v.uploadId}/`) || p.includes(".."),
    );
    if (invalide) ctx.addIssue({ code: "custom", path: ["fichiers"], message: "Fichiers invalides." });
  });
export type AuditSubmission = z.infer<typeof auditSubmissionSchema>;

/** Chemin de rangement d'un fichier joint : dossier de l'envoi + nom nettoyé. */
export function cheminFichier(uploadId: string, index: number, nom: string): string {
  const match = nom.match(/\.([A-Za-z0-9]{1,8})$/);
  const ext = match ? `.${match[1].toLowerCase()}` : "";
  const base =
    nom
      .replace(/\.[^.]+$/, "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "fichier";
  return `${uploadId}/${index + 1}-${base}${ext}`;
}
