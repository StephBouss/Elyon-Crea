"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle, ArrowRight, BarChart2, Briefcase, ChevronDown, Globe, Loader2, Mail, Megaphone, MessageSquare, Palette, Phone,
  ShoppingCart, Sparkles, Star, TrendingUp, User, Video, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useForm, useWatch, type FieldError } from "react-hook-form";
import { AuditSuccess } from "@/components/site/audit/audit-success";
import { FilePicker } from "@/components/site/audit/file-picker";
import { LinksInput } from "@/components/site/audit/links-input";
import { WhatsAppIcon } from "@/components/site/icons/brand-icons";
import { envoyerDemandeAudit } from "@/lib/audit/client";
import {
  auditFormSchema, BESOINS, BUDGETS, formuleDepuisParam, nomFormule, SECTEURS, type AuditFormValues,
} from "@/lib/audit/schema";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const ICONES_BESOINS: Record<string, LucideIcon> = {
  identite: Palette, visibilite: TrendingUp, ecommerce: ShoppingCart, video: Video,
  "audit-marketing": BarChart2, evenement: Megaphone, "site-vitrine": Globe, ia: Sparkles,
};

/** Champ sombre de la charte : fond aubergine profond, filet fin, arrondi 6 px, halo magenta lumineux au focus. */
const champ = "block min-h-12 w-full min-w-0 rounded-sm border border-line bg-deep-2 px-4 py-3 text-base text-ink transition-[border-color,box-shadow,background-color] duration-300 placeholder:text-ink-muted/65 hover:border-ink-muted/40 focus:border-magenta-dark focus:bg-deep-2 focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-magenta-dark)_22%,transparent),0_0_28px_-6px_var(--color-magenta-dark)] focus:outline-none aria-invalid:border-destructive aria-invalid:focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-destructive)_22%,transparent)] disabled:cursor-not-allowed disabled:opacity-60";
const libelle = "mb-2 block font-display text-[0.9375rem] leading-snug font-semibold text-ink";
/** Le focus de la case passe en cyan plein, lisible sur l'aubergine. */
const caseACocher = "case-a-cocher focus-visible:outline-accent";

type Etat = { etape: "formulaire" | "envoi" } | { etape: "erreur"; message: string } | { etape: "succes"; nom: string; entreprise: string };

function Erreur({ id, erreur }: { id: string; erreur?: FieldError }) {
  if (!erreur?.message) return null;
  return (
    <p id={`${id}-erreur`} className="mt-2 flex items-start gap-1.5 text-[0.9375rem] leading-snug font-medium text-destructive">
      <AlertCircle aria-hidden size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />
      <span className="min-w-0">{erreur.message}</span>
    </p>
  );
}

/** Attributs d'accessibilité d'un champ selon son erreur. */
const aria = (id: string, erreur?: FieldError) => ({
  id,
  "aria-invalid": erreur ? true : undefined,
  "aria-describedby": erreur ? `${id}-erreur` : undefined,
});

const sansAbonnement = () => () => {};

/**
 * Formule choisie sur l'accueil (`?formule=<slug>`), lue dans le navigateur : la page reste pré-générée.
 * Un slug inconnu donne null et n'affiche rien.
 */
function useFormuleChoisie() {
  const recherche = useSyncExternalStore(sansAbonnement, () => window.location.search, () => "");
  return formuleDepuisParam(new URLSearchParams(recherche).get("formule"));
}

export function AuditForm() {
  const formule = useFormuleChoisie();
  const [etat, setEtat] = useState<Etat>({ etape: "formulaire" });
  const [fichiers, setFichiers] = useState<File[]>([]);
  const { register, handleSubmit, setValue, control, trigger, formState: { errors, isSubmitted } } = useForm({
    resolver: zodResolver(auditFormSchema),
    mode: "onTouched",
    defaultValues: {
      nom: "", email: "", entreprise: "", telephone: "", message: "", liens: [], besoins: [],
      consentMarketing: false, website: "",
    },
  });
  const liens = useWatch({ control, name: "liens" }) ?? [];
  const envoi = etat.etape === "envoi";
  const whatsapp = buildWhatsAppLink(siteConfig.whatsappNumero, siteConfig.messageWhatsAppDefaut);

  const envoyer = async (valeurs: AuditFormValues) => {
    setEtat({ etape: "envoi" });
    const resultat = await envoyerDemandeAudit({ ...valeurs, formule }, fichiers);
    setEtat(resultat.ok
      ? { etape: "succes", nom: valeurs.nom, entreprise: valeurs.entreprise }
      : { etape: "erreur", message: resultat.message });
  };

  if (etat.etape === "succes") return <AuditSuccess nom={etat.nom} entreprise={etat.entreprise} />;

  const avecIcone = (Icone: LucideIcon, contenu: React.ReactNode) => (
    <div className="relative">
      <Icone aria-hidden size={18} strokeWidth={1.75} className="pointer-events-none absolute top-[0.9rem] left-4 text-ink-muted" />
      {contenu}
    </div>
  );

  return (
    <form noValidate onSubmit={handleSubmit(envoyer)} className="scheme-dark space-y-8" aria-busy={envoi}>
      {formule && (
        <p className="flex min-w-0 items-start gap-3 rounded-md border border-magenta-dark/40 bg-magenta/20 px-4 py-3 text-base text-ink">
          <Star aria-hidden size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-magenta-text-dark" />
          <span className="min-w-0">Formule choisie : <strong className="font-semibold">{nomFormule(formule)}</strong></span>
        </p>
      )}
      <fieldset disabled={envoi} className="min-w-0 space-y-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="nom" className={libelle}>Votre nom</label>
            {avecIcone(User, <input {...aria("nom", errors.nom)} {...register("nom")} autoComplete="name" placeholder="Jean Dupont" className={cn(champ, "ps-11")} />)}
            <Erreur id="nom" erreur={errors.nom} />
          </div>
          <div className="min-w-0">
            <label htmlFor="email" className={libelle}>Adresse e-mail</label>
            {avecIcone(Mail, <input {...aria("email", errors.email)} {...register("email")} type="email" autoComplete="email" inputMode="email" placeholder="jean@exemple.com" className={cn(champ, "ps-11")} />)}
            <Erreur id="email" erreur={errors.email} />
          </div>
          <div className="min-w-0">
            <label htmlFor="entreprise" className={libelle}>{"Nom de l'entreprise"}</label>
            {avecIcone(Briefcase, <input {...aria("entreprise", errors.entreprise)} {...register("entreprise")} autoComplete="organization" placeholder="Ma Boutique & Co" className={cn(champ, "ps-11")} />)}
            <Erreur id="entreprise" erreur={errors.entreprise} />
          </div>
          <div className="min-w-0">
            <label htmlFor="secteur" className={libelle}>{"Secteur d'activité"}</label>
            <div className="relative">
              <select {...aria("secteur", errors.secteur)} {...register("secteur")} defaultValue="" className={cn(champ, "cursor-pointer appearance-none pe-11")}>
                <option value="" disabled>Sélectionner un secteur</option>
                {SECTEURS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown aria-hidden size={18} strokeWidth={1.75} className="pointer-events-none absolute top-[0.9rem] right-4 text-ink-muted" />
            </div>
            <Erreur id="secteur" erreur={errors.secteur} />
          </div>
          <div className="min-w-0">
            <label htmlFor="telephone" className={libelle}>Téléphone</label>
            {avecIcone(Phone, <input {...aria("telephone", errors.telephone)} {...register("telephone")} type="tel" autoComplete="tel" inputMode="tel" placeholder="+241 77 00 00 00" className={cn(champ, "ps-11")} />)}
            <Erreur id="telephone" erreur={errors.telephone} />
          </div>
          <div className="min-w-0">
            <label htmlFor="budget" className={libelle}>Budget annuel (XAF)</label>
            <div className="relative">
              <select {...aria("budget", errors.budget)} {...register("budget")} defaultValue="" className={cn(champ, "cursor-pointer appearance-none pe-11")}>
                <option value="" disabled>Sélectionner une tranche</option>
                {BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
              </select>
              <ChevronDown aria-hidden size={18} strokeWidth={1.75} className="pointer-events-none absolute top-[0.9rem] right-4 text-ink-muted" />
            </div>
            <Erreur id="budget" erreur={errors.budget} />
          </div>
        </div>

        <fieldset aria-describedby={errors.besoins ? "besoins-erreur" : undefined} className="min-w-0 border-t border-line pt-8">
          <legend className={cn(libelle, "float-left w-full")}>Quel est votre besoin principal ? (cochez toutes les cases pertinentes)</legend>
          <div className="clear-left grid grid-cols-1 gap-3 md:grid-cols-2">
            {BESOINS.map(({ value, label }) => {
              const Icone = ICONES_BESOINS[value];
              return (
                <label key={value} className="flex min-h-12 min-w-0 cursor-pointer items-start gap-3 rounded-md border border-line px-4 py-3 text-base text-ink transition-colors duration-200 bg-deep-2/60 hover:border-ink-muted/40 has-checked:border-magenta-dark has-checked:bg-magenta/20 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
                  <input type="checkbox" value={value} {...register("besoins")} className={caseACocher} />
                  <Icone aria-hidden size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-accent" />
                  <span className="min-w-0">{label}</span>
                </label>
              );
            })}
          </div>
          <Erreur id="besoins" erreur={errors.besoins as FieldError | undefined} />
        </fieldset>

        <div className="min-w-0 border-t border-line pt-8">
          <label htmlFor="message" className={libelle}>Parlez-nous de votre projet (optionnel)</label>
          {avecIcone(MessageSquare, (
            <textarea
              {...aria("message", errors.message)}
              {...register("message")}
              rows={5}
              placeholder="Décrivez brièvement votre situation actuelle, vos défis et vos ambitions…"
              className={cn(champ, "resize-y ps-11")}
            />
          ))}
          <Erreur id="message" erreur={errors.message} />
        </div>

        <div className="min-w-0">
          <p className={libelle}>Partagez les documents à auditer (optionnel)</p>
          <FilePicker fichiers={fichiers} onChange={setFichiers} desactive={envoi} />
          <div className="mt-4">
            <LinksInput
              liens={liens}
              erreurs={Array.isArray(errors.liens) ? errors.liens.map((e) => e?.message) : []}
              onChange={(valeurs) => setValue("liens", valeurs, { shouldValidate: isSubmitted })}
              onBlur={() => { if (isSubmitted) void trigger("liens"); }}
              desactive={envoi}
              classeChamp={champ}
            />
          </div>
        </div>

        <div className="space-y-4 border-t border-line pt-8">
          <div>
            <label className="flex cursor-pointer items-start gap-3 text-base text-ink-muted">
              <input type="checkbox" {...aria("consentConfidentialite", errors.consentConfidentialite)} {...register("consentConfidentialite")} className={caseACocher} />
              <span>
                {"J'accepte la "}
                <Link href="/mentions-legales#donnees-personnelles" prefetch={false} className="font-medium text-magenta-text-dark underline underline-offset-4 hover:no-underline">politique de confidentialité</Link>.
              </span>
            </label>
            <Erreur id="consentConfidentialite" erreur={errors.consentConfidentialite} />
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-base text-ink-muted">
            <input type="checkbox" {...register("consentMarketing")} className={caseACocher} />
            <span>Je souhaite recevoir les conseils d’Elyon Créa par e-mail.</span>
          </label>
        </div>

        {/* Piège à robots : invisible pour les visiteurs et les lecteurs d'écran. */}
        <div aria-hidden="true" data-allow-overflow className="sr-only">
          <label htmlFor="website">Site web</label>
          <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </div>
      </fieldset>

      {etat.etape === "erreur" && (
        <div role="alert" className="flex items-start gap-3 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-base text-ink">
          <AlertCircle aria-hidden size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-destructive" />
          <div className="min-w-0">
            <p>{etat.message}</p>
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-3">
                <WhatsAppIcon className="size-5" /> Écrire sur WhatsApp
              </a>
            )}
          </div>
        </div>
      )}

      <div>
        <button type="submit" disabled={envoi} className="btn-pill group min-h-13 w-full text-base shadow-[0_12px_40px_-14px_var(--color-magenta-dark)] transition-shadow hover:shadow-[0_16px_48px_-12px_var(--color-magenta-dark)] disabled:cursor-wait disabled:opacity-75 disabled:hover:translate-y-0">
          {envoi && <Loader2 aria-hidden size={18} strokeWidth={2} className="animate-spin" />}
          {envoi ? "Envoi en cours…" : "Recevoir mon audit gratuit"}
          {!envoi && <ArrowRight aria-hidden size={18} strokeWidth={1.75} className="transition-transform duration-300 group-hover:translate-x-1" />}
        </button>
        <p className="mt-4 text-center text-sm text-ink-muted">Nous vous répondrons {siteConfig.delaiReponse}.</p>
      </div>
    </form>
  );
}
