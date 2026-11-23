"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  BarChart2, Briefcase, ChevronDown, Mail, Megaphone, MessageSquare, Palette, Phone, ShoppingCart,
  TrendingUp, User, Video, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch, type FieldError } from "react-hook-form";
import { AuditSuccess } from "@/components/site/audit/audit-success";
import { FilePicker } from "@/components/site/audit/file-picker";
import { LinksInput } from "@/components/site/audit/links-input";
import { WhatsAppIcon } from "@/components/site/icons/brand-icons";
import { envoyerDemandeAudit } from "@/lib/audit/client";
import { auditFormSchema, BESOINS, BUDGETS, SECTEURS, type AuditFormValues } from "@/lib/audit/schema";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const ICONES_BESOINS: Record<string, LucideIcon> = {
  identite: Palette, visibilite: TrendingUp, ecommerce: ShoppingCart, video: Video,
  "audit-marketing": BarChart2, evenement: Megaphone,
};

const champ = "block min-h-12 w-full min-w-0 rounded-[12px] border border-line bg-transparent px-4 py-3 text-base text-ink placeholder:text-ash focus:border-accent focus:outline-none aria-invalid:border-destructive disabled:opacity-60";
const libelle = "text-label mb-2 block text-ink";
const caseACocher = "case-a-cocher";

type Etat = { etape: "formulaire" | "envoi" } | { etape: "erreur"; message: string } | { etape: "succes"; nom: string; entreprise: string };

function Erreur({ id, erreur }: { id: string; erreur?: FieldError }) {
  if (!erreur?.message) return null;
  return <p id={`${id}-erreur`} className="mt-2 text-sm text-destructive">{erreur.message}</p>;
}

/** Attributs d'accessibilité d'un champ selon son erreur. */
const aria = (id: string, erreur?: FieldError) => ({
  id,
  "aria-invalid": erreur ? true : undefined,
  "aria-describedby": erreur ? `${id}-erreur` : undefined,
});

export function AuditForm() {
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
    const resultat = await envoyerDemandeAudit(valeurs, fichiers);
    setEtat(resultat.ok
      ? { etape: "succes", nom: valeurs.nom, entreprise: valeurs.entreprise }
      : { etape: "erreur", message: resultat.message });
  };

  if (etat.etape === "succes") return <AuditSuccess nom={etat.nom} entreprise={etat.entreprise} />;

  const avecIcone = (Icone: LucideIcon, contenu: React.ReactNode) => (
    <div className="relative">
      <Icone aria-hidden size={18} className="pointer-events-none absolute top-[0.9rem] left-4 text-ash" />
      {contenu}
    </div>
  );

  return (
    <form noValidate onSubmit={handleSubmit(envoyer)} className="scheme-dark space-y-8" aria-busy={envoi}>
      <fieldset disabled={envoi} className="min-w-0 space-y-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-6">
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
              <select {...aria("secteur", errors.secteur)} {...register("secteur")} defaultValue="" className={cn(champ, "appearance-none pe-11")}>
                <option value="" disabled>Sélectionner un secteur</option>
                {SECTEURS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown aria-hidden size={18} className="pointer-events-none absolute top-[0.9rem] right-4 text-ash" />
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
              <select {...aria("budget", errors.budget)} {...register("budget")} defaultValue="" className={cn(champ, "appearance-none pe-11")}>
                <option value="" disabled>Sélectionner une tranche</option>
                {BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
              </select>
              <ChevronDown aria-hidden size={18} className="pointer-events-none absolute top-[0.9rem] right-4 text-ash" />
            </div>
            <Erreur id="budget" erreur={errors.budget} />
          </div>
        </div>

        <fieldset aria-describedby={errors.besoins ? "besoins-erreur" : undefined} className="min-w-0">
          <legend className={libelle}>Quel est votre besoin principal ? (cochez toutes les cases pertinentes)</legend>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {BESOINS.map(({ value, label }) => {
              const Icone = ICONES_BESOINS[value];
              return (
                <label key={value} className="flex min-h-12 cursor-pointer items-start gap-3 rounded-[12px] border border-line px-4 py-3 text-base text-ink hover:border-accent has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
                  <input type="checkbox" value={value} {...register("besoins")} className={caseACocher} />
                  <Icone aria-hidden size={18} className="mt-0.5 shrink-0 text-accent" />
                  <span className="min-w-0">{label}</span>
                </label>
              );
            })}
          </div>
          <Erreur id="besoins" erreur={errors.besoins as FieldError | undefined} />
        </fieldset>

        <div className="min-w-0">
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
          <div className="mt-3">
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

        <div className="space-y-4">
          <div>
            <label className="flex cursor-pointer items-start gap-3 text-base text-mist">
              <input type="checkbox" {...aria("consentConfidentialite", errors.consentConfidentialite)} {...register("consentConfidentialite")} className={caseACocher} />
              <span>
                {"J'accepte la "}
                <Link href="/mentions-legales#donnees-personnelles" prefetch={false} className="text-accent underline underline-offset-4">politique de confidentialité</Link>.
              </span>
            </label>
            <Erreur id="consentConfidentialite" erreur={errors.consentConfidentialite} />
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-base text-mist">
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
        <div role="alert" className="rounded-[12px] border border-destructive px-4 py-4 text-base text-ink">
          <p>{etat.message}</p>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-2 text-accent">
              <WhatsAppIcon className="size-5" /> Écrire sur WhatsApp
            </a>
          )}
        </div>
      )}

      <div>
        <button type="submit" disabled={envoi} className="btn-pill min-h-12 w-full disabled:opacity-70">
          {envoi ? "Envoi en cours…" : "Recevoir mon audit gratuit"}
        </button>
        <p className="mt-4 text-center text-sm text-ash">Nous vous répondrons {siteConfig.delaiReponse}.</p>
      </div>
    </form>
  );
}
