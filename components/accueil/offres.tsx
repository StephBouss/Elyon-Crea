import Link from "next/link";
import { ArrowRight, Check, Star } from "lucide-react";
import { STACK_ITEMS, valeurTotaleStack } from "@/lib/content/stack";
import { prixAffiche } from "@/lib/content/mappers";
import { MENTION_PRIX } from "@/lib/content/static";
import type { Formule } from "@/lib/content/types";
import { formatFCFA, formatNombre } from "@/lib/format";
import { cn } from "@/lib/utils";
import anneau360 from "@/public/images/visuels/anneau-360.webp";
import { AccentPlume, SphereChrome } from "./accents";
import { ObjetFlottant } from "./objet-flottant";
import { Lumieres, Plumes } from "./plumes";
import { CONTENEUR, SECTION, TitreSection } from "./titre-section";

const total = formatFCFA(valeurTotaleStack(STACK_ITEMS));
/** Le bouton d’une formule transmet son choix au formulaire d’audit (« Formule choisie : … »). */
const lienAudit = (slug: string) => `/audit-gratuit?formule=${encodeURIComponent(slug)}`;

/** Mention fiscale sous chaque prix : petite, discrète, jamais coupée. */
function MentionPrix({ className }: { className?: string }) {
  return <p className={cn("text-sm whitespace-nowrap text-ink-muted", className)}>{MENTION_PRIX}</p>;
}

function Coche({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full bg-magenta text-white", className)}>
      <Check className="size-3.5" strokeWidth={2.5} />
    </span>
  );
}

export function ContenuOffre({ formule, tarifIndicatif }: { formule?: Formule; tarifIndicatif: boolean }) {
  return (
    <section id="offre" className={cn(SECTION, "relative isolate bg-deep-2")} aria-labelledby="offre-titre">
      <div className={CONTENEUR}>
        <TitreSection id="offre-titre" label="L’offre L’Envol 360°" titre="Voici tout ce que contient L’Envol 360°." accent="L’Envol 360°."
          texte={`Chaque élément résout un problème concret. Pris séparément, cet ensemble vaut ${total}.`} centre={false} />
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)] lg:gap-20">
          <div className="min-w-0">
            <ul data-cascade className="border-t border-line">{STACK_ITEMS.map(({ label, valeur }) => (
              <li key={label} className="group flex items-center gap-3 border-b border-line py-5 transition-colors hover:bg-white/[0.03] md:gap-5 md:py-6">
                <Coche />
                <span className="min-w-0 flex-1 text-ink">{label}</span>
                <strong className="shrink-0 font-display text-[0.9375rem] font-semibold whitespace-nowrap text-ink-muted transition-colors group-hover:text-ink md:text-base">{formatFCFA(valeur)}</strong>
              </li>
            ))}</ul>
            <ObjetFlottant
              image={anneau360}
              alt="Anneau lumineux 360° entouré des objets de la marque en verre irisé"
              sizes="(min-width: 1024px) 28rem, (min-width: 768px) 420px, 300px"
              className="mx-auto mt-10 w-full max-w-[300px] md:max-w-[420px] lg:mt-14 lg:max-w-md"
            />
          </div>
          {formule && (
            <div data-apparition className="carte-lumineuse relative mx-auto flex w-full max-w-md flex-col rounded-3xl border border-line bg-raised p-7 text-center md:p-10 lg:sticky lg:top-28">
              <Plumes dessin className="absolute top-6 right-6 w-11" />
              <p className="text-label text-magenta-text-dark">{formule.nom}</p>
              <p className="mt-7 text-sm text-ink-muted">Valeur totale</p>
              <del className="mt-1 font-display text-lg font-semibold whitespace-nowrap text-ink-muted decoration-magenta-dark decoration-2">{total}</del>
              <div className="my-7 h-px bg-line" />
              <p className="text-sm text-ink-muted">{tarifIndicatif ? "Prix de référence" : "Votre prix"}</p>
              <strong className="mt-2 font-display text-[clamp(2.25rem,4.4vw,3rem)] leading-none font-bold tracking-[-0.03em] whitespace-nowrap text-ink">
                {formule.prix !== null ? formatNombre(formule.prix) : prixAffiche(formule)}
              </strong>
              {formule.prix !== null && <span className="mt-2 font-display text-sm font-semibold tracking-[0.14em] text-magenta-text-dark">FCFA</span>}
              {formule.prix !== null && <MentionPrix className="mt-3" />}
              <Link data-magnetique className="btn-pill mt-8 w-full" href={lienAudit(formule.slug)}>
                {formule.cta}<ArrowRight aria-hidden className="fleche-glisse size-4" strokeWidth={2} />
              </Link>
            </div>
          )}
        </div>
      </div>
      <Lumieres halos={[{ couleur: "magenta", className: "top-1/3 right-0 w-[min(40rem,90%)]", parallaxe: -25 }]} />
    </section>
  );
}

export function Formules({ formules, tarifIndicatif }: { formules: Formule[]; tarifIndicatif: boolean }) {
  return (
    <section id="formules" className={cn(SECTION, "relative isolate")} aria-labelledby="formules-titre">
      <div className={CONTENEUR}>
        <TitreSection id="formules-titre" label="Formules & tarifs" titre="Choisissez la formule qui vous fait décoller." accent="décoller."
          texte="Des offres pensées pour chaque étape de votre croissance." />
        <div data-cascade className="flex flex-col items-center gap-10 lg:flex-row lg:items-stretch lg:justify-center lg:gap-6">{formules.map((formule) => (
          <article key={formule.id} className={cn(
            "relative flex w-full max-w-xl min-w-0 flex-col rounded-3xl border p-7 md:p-10 lg:max-w-md lg:flex-1",
            formule.miseEnAvant
              ? "carte-vedette border-magenta-dark/30 bg-raised max-lg:order-first"
              : "carte-lumineuse border-line bg-white/[0.03]",
          )}>
            {formule.miseEnAvant && (
              <span className="absolute top-0 left-1/2 z-10 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-magenta px-4 py-1.5 font-display text-xs font-semibold whitespace-nowrap text-white">
                <Star aria-hidden className="size-3.5" strokeWidth={2} />{tarifIndicatif ? "L’offre complète" : "À la une"}
              </span>
            )}
            <h3 className="text-label text-magenta-text-dark">{formule.nom}</h3>
            <p className="mt-4 font-display text-[clamp(1.75rem,2.6vw,2.25rem)] leading-tight font-bold tracking-[-0.02em] text-ink">{prixAffiche(formule)}</p>
            {formule.prix !== null && <MentionPrix className="mt-2" />}
            {tarifIndicatif && <p className="mt-2 text-sm text-ink-muted">Tarif de référence</p>}
            {formule.prixNote && <p className="mt-2 text-sm text-ink-muted">{formule.prixNote}</p>}
            <p className="text-subheading mt-6 text-ink">{formule.accroche}</p>
            <p className="mt-2 text-ink-muted">{formule.description}</p>
            <ul className="mt-7 mb-9 grid gap-3.5 border-t border-line pt-7">{formule.avantages.map((item) => (
              <li key={item} className="flex items-start gap-3 text-ink"><Coche className="mt-0.5" /><span className="min-w-0">{item}</span></li>
            ))}</ul>
            <Link data-magnetique={formule.miseEnAvant || undefined} className={cn("mt-auto w-full", formule.miseEnAvant ? "btn-pill" : "btn-ghost")} href={lienAudit(formule.slug)}>
              {formule.cta}<ArrowRight aria-hidden className="fleche-glisse size-4" strokeWidth={2} />
            </Link>
          </article>))}</div>
        {formules.length === 0 && <p className="text-center"><Link className="btn-pill" href="/audit-gratuit">Demander une offre adaptée</Link></p>}
      </div>
      <AccentPlume numero={1} className="top-[6%] right-[4%] w-28" />
      <SphereChrome className="top-[12%] left-[7%] w-12" />
      <Lumieres halos={[
        { couleur: "magenta", className: "top-1/4 left-[5%] w-[min(56rem,90%)]", parallaxe: -20 },
        { couleur: "cyan", className: "bottom-0 left-0 w-[min(28rem,70%)]", parallaxe: -40 },
      ]} />
    </section>
  );
}
