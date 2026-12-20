import Link from "next/link";
import ampouleColibri from "@/public/images/visuels/ampoule-colibri.webp";
import { ArrowRight, Check, Clock, Gift, Layers, Minus, Plus, Rocket, ShieldCheck, User, Zap } from "lucide-react";
import { Counter } from "@/components/site/motion/counter";
import { CHIFFRES } from "@/lib/content/static";
import { POLES } from "@/lib/content/expertises";
import type { FaqItem } from "@/lib/content/types";
import { A_CONFIRMER, siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { ObjetFlottant } from "./objet-flottant";
import { Lumieres, Plumes } from "./plumes";
import { AvecAccent, CONTENEUR, GRAND_TITRE, SECTION, Surtitre, TitreSection } from "./titre-section";

const TRAIT = 1.75;
/** Bouton secondaire sur fond sombre ou magenta : contour blanc fin. */
const CONTOUR = "inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-white/50 px-6 py-3 text-center font-display text-[0.9375rem] font-semibold text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan";

export function Chiffres() {
  return (
    <section id="chiffres" className="theme-sombre border-y border-line bg-deep-2" aria-label="Chiffres clés">
      <dl data-cascade className={cn(CONTENEUR, "grid grid-cols-2 md:grid-cols-4")}>
        {CHIFFRES.map(({ label, valeur, prefixe, suffixe }, i) => (
          <div key={label} className={cn(
            "flex min-w-0 flex-col-reverse justify-center gap-3 border-line px-3 py-10 text-center md:py-14",
            i % 2 === 1 && "border-l",
            i >= 2 && "max-md:border-t md:border-l",
          )}>
            <dt className="text-sm text-ink-muted md:text-base">{label}</dt>
            <dd className={cn(
              "font-display leading-tight font-bold text-magenta-text-dark",
              valeur === null ? "text-lg break-words md:text-2xl" : "text-[clamp(2rem,3.6vw,2.75rem)]",
            )}>
              {valeur === null ? A_CONFIRMER : <Counter to={valeur} prefixe={prefixe} suffixe={suffixe} />}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Bandeau infini des métiers (titres des pôles d'expertise), séparés par des points magenta. */
export function BandeauMetiers() {
  const serie = POLES.map(({ titre }) => titre);
  return (
    // Bande claire (rose poudré) : une respiration dans la page sombre. Le fondu des bords ne touche que le texte.
    <div aria-hidden="true" data-allow-overflow className="theme-clair bg-magenta-soft py-4 md:py-5">
      <div className="defilant-cadre overflow-clip">
        <div className="defilant">
          {[0, 1].map((copie) => (
            <ul key={copie} className="flex shrink-0 items-center">
              {serie.map((titre) => (
                <li key={titre} className="flex items-center gap-6 pe-6 font-display text-[0.8125rem] font-semibold tracking-[0.16em] whitespace-nowrap text-ink uppercase transition-colors duration-300 hover:text-magenta md:gap-10 md:pe-10 md:text-sm">
                  {titre}
                  <span className="size-1.5 rounded-full bg-magenta" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Trait qui se trace au défilement (vertical sur grand écran), avec une pastille magenta au centre. */
function Separateur({ fleche = false }: { fleche?: boolean }) {
  return (
    <div aria-hidden="true" className="flex items-center gap-4 lg:flex-col lg:self-stretch">
      <span className="relative h-px flex-1 bg-line lg:h-auto lg:w-px">
        <span data-trait className="absolute inset-0 origin-left bg-magenta-dark lg:origin-top" />
      </span>
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-magenta text-white ring-8 ring-magenta/15">
        {fleche ? <ArrowRight className="size-5 max-lg:rotate-90" strokeWidth={2} /> : <Check className="size-5" strokeWidth={2} />}
      </span>
      <span className="relative h-px flex-1 bg-line lg:h-auto lg:w-px">
        <span data-trait className="absolute inset-0 origin-left bg-cyan lg:origin-top" />
      </span>
    </div>
  );
}

const DUO = "grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-16";

export function ProblemeSolution() {
  return (
    <section id="probleme" className={cn(SECTION, "relative isolate")} aria-labelledby="probleme-titre">
      <div className={cn(CONTENEUR, DUO)}>
        <div className="min-w-0 lg:py-12">
          <Surtitre>Le problème</Surtitre>
          <h2 id="probleme-titre" data-titre className="mt-5 font-display text-[clamp(1.625rem,2.8vw,2.25rem)] leading-[1.15] font-semibold tracking-[-0.02em] text-balance text-ink">
            Une image qui fait « amateur » fait fuir vos clients avant même de vous parler.
          </h2>
          <p data-apparition className="text-body-lg mt-6 text-pretty text-ink-muted">On vous juge en 3 secondes. Un logo bricolé, un site absent, des visuels réseaux incohérents… et le client sérieux passe à côté, même si votre travail est excellent. Et jongler avec cinq prestataires différents ne donne qu’une image décousue et des délais qui s’éternisent.</p>
          <ObjetFlottant
            image={ampouleColibri}
            alt="Ampoule en verre lumineuse où se pose un colibri : l’idée qui prend son envol"
            sizes="(min-width: 1024px) 28rem, (min-width: 768px) 420px, 300px"
            className="mx-auto mt-10 w-full max-w-[300px] md:max-w-[420px] lg:mt-12 lg:max-w-md"
          />
        </div>
        <Separateur fleche />
        <div data-apparition className="carte-lumineuse relative min-w-0 rounded-3xl border border-line bg-raised p-6 md:p-10">
          <Surtitre className="text-accent">Solution — L’Envol 360°</Surtitre>
          <h2 className="mt-5 font-display text-[clamp(1.625rem,2.8vw,2.25rem)] leading-[1.15] font-semibold tracking-[-0.02em] text-balance text-ink">
            <AvecAccent texte="L’Envol 360° — votre marque complète, clé en main." accent="clé en main." />
          </h2>
          <p className="text-body-lg mt-6 text-pretty text-ink-muted">Tout ce qu’il faut pour être vu, reconnu et choisi, réuni par une seule équipe créative. Vous validez, on exécute.</p>
          <ul className="mt-8 mb-9 grid gap-6">
            {[
              { Icone: User, titre: "Un seul interlocuteur", texte: "Une équipe, un chef de projet, une vision d’ensemble." },
              { Icone: Layers, titre: "Cohérent partout", texte: "Du logo au goodie, la même identité forte." },
            ].map(({ Icone, titre, texte }) => (
              <li key={titre} className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-magenta-dark/40 bg-magenta/20 text-magenta-text-dark">
                  <Icone aria-hidden className="size-5" strokeWidth={TRAIT} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-subheading text-ink">{titre}</h3>
                  <p className="mt-1 text-ink-muted">{texte}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link data-magnetique className="btn-pill max-sm:w-full" href="/#formules">
            Réserve ton offre<ArrowRight aria-hidden className="fleche-glisse size-4" strokeWidth={2} />
          </Link>
        </div>
      </div>
      <Lumieres halos={[
        { couleur: "magenta", className: "top-[10%] right-0 w-[min(44rem,90%)]", parallaxe: -30 },
        { couleur: "cyan", className: "bottom-0 left-0 w-[min(30rem,70%)]", parallaxe: -15 },
      ]} />
    </section>
  );
}

export function Garantie() {
  return (
    <section className={cn(SECTION, "relative isolate")} aria-labelledby="garantie-titre">
      <div className={cn(CONTENEUR, DUO, "lg:items-center")}>
        <div className="min-w-0">
          <Surtitre>Garantie</Surtitre>
          <h2 className={cn(GRAND_TITRE, "mt-5 text-[clamp(1.75rem,3.2vw,2.5rem)]")} data-titre id="garantie-titre">
            <AvecAccent texte="Vous ne validez que si vous êtes fier de votre image." accent="fier" />
          </h2>
          <div data-cascade className="mt-8 flex flex-wrap gap-3">
            {[{ Icone: ShieldCheck, texte: "Satisfaction garantie" }, { Icone: Clock, texte: "Délai garanti" }].map(({ Icone, texte }) => (
              <span key={texte} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white/5 px-4 font-display text-[0.9375rem] font-semibold text-ink">
                <Icone aria-hidden className="size-4.5 text-accent" strokeWidth={TRAIT} />{texte}
              </span>
            ))}
          </div>
        </div>
        <Separateur />
        <div data-apparition className="min-w-0">
          <Surtitre className="text-accent">Notre engagement</Surtitre>
          <p className="mt-5 font-display text-[clamp(1.0625rem,1.5vw,1.25rem)] leading-snug font-semibold text-pretty text-ink">On retravaille chaque livrable jusqu’à votre « oui » franc. Votre équipe créative vous accompagne jusqu’à la validation.</p>
          <div className="mt-8 flex items-start gap-4 rounded-2xl border border-magenta-dark/40 bg-magenta/15 p-5 text-ink">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-magenta text-white">
              <Gift aria-hidden className="size-5" strokeWidth={TRAIT} />
            </span>
            <p className="min-w-0 pt-1">Le premier mois de gestion de vos réseaux vous est offert à partir de 5 mois d’accompagnement.</p>
          </div>
        </div>
      </div>
      <Lumieres halos={[{ couleur: "magenta", className: "top-0 left-0 w-[min(36rem,80%)]", parallaxe: -20 }]} />
    </section>
  );
}

// Ces renseignements pratiques restent utiles en attendant les questions publiées par l’équipe.
const questionsPratiques: FaqItem[] = [
  { id: "auditer", question: "Comment demander un audit gratuit ?", reponse: "Le formulaire d’audit gratuit vous permet de présenter votre entreprise, vos besoins et les supports que vous souhaitez partager." },
  { id: "logo", question: "J’ai déjà un logo. Pouvez-vous le retravailler ?", reponse: "Oui. Le relooking du logo et la charte graphique font partie de L’Envol 360°. Vous pouvez joindre votre logo à votre demande d’audit." },
  { id: "delai", question: "Quand vais-je recevoir une réponse ?", reponse: `L’équipe vous répond ${siteConfig.delaiReponse} après votre demande d’audit.` },
  { id: "print", question: "Vous faites aussi l’impression et les goodies ?", reponse: "Oui. Notre équipe prend en charge l’impression petit et grand format, le packaging et les objets publicitaires personnalisés." },
];

export function Faq({ questions }: { questions: FaqItem[] }) {
  // Les questions publiées passent d’abord ; on garde les renseignements pratiques qu’elles ne couvrent pas (audit, délai).
  const liste = questions.length
    ? [...questions, ...questionsPratiques.filter(({ id }) => id === "auditer" || id === "delai")]
    : questionsPratiques;
  return (
    <section id="faq" className={cn(SECTION, "bg-deep-2")} aria-labelledby="faq-titre">
      <div className={cn(CONTENEUR, "grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20")}>
        <TitreSection id="faq-titre" label="FAQ" titre="Questions fréquentes" centre={false} className="mb-0 lg:sticky lg:top-32 lg:self-start" />
        <div data-cascade className="min-w-0 border-t border-line">
          {liste.map(({ id, question, reponse }, i) => (
            <details key={id} name="faq-accueil" open={i === 0} className="group border-b border-line">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-5 font-display text-base md:text-[1.0625rem] font-semibold text-ink transition-colors hover:text-magenta-text-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan md:text-xl [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">{question}</span>
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-magenta-text-dark transition-colors group-open:border-magenta group-open:bg-magenta group-open:text-white">
                  <Plus className="size-4 group-open:hidden" strokeWidth={2} />
                  <Minus className="hidden size-4 group-open:block" strokeWidth={2} />
                </span>
              </summary>
              <p className="max-w-2xl pe-14 pb-6 text-pretty text-ink-muted">{reponse}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AppelAudit() {
  return (
    <section className="pb-20 md:pb-28" aria-labelledby="appel-titre">
      <div className={CONTENEUR}>
        <div data-apparition className="theme-sombre relative isolate overflow-clip rounded-3xl bg-magenta px-6 py-16 text-center md:px-12 md:py-24">
          <header className="mx-auto max-w-4xl">
            <p className="text-label inline-flex items-center gap-2.5 text-white before:size-1.5 before:rounded-full before:bg-cyan before:content-['']">Audit gratuit</p>
            <h2 id="appel-titre" data-titre className="mt-5 font-display text-[clamp(2rem,4.8vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-white">
              Prêt à faire décoller votre marque ?
            </h2>
            <p className="text-body-lg mx-auto mt-6 max-w-2xl text-pretty text-white/90">Commencez par un audit gratuit de votre image. Nous identifions avec vous ce qui peut être amélioré et les premières actions à mettre en place.</p>
          </header>
          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link data-magnetique href="/audit-gratuit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-white px-6 py-3 text-center font-display text-[0.9375rem] font-semibold text-magenta transition-colors hover:bg-magenta-soft focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white">
              <Zap aria-hidden className="size-4.5" strokeWidth={TRAIT} />Recevoir mon audit gratuit
            </Link>
            <a className={CONTOUR} href="#offre"><Rocket aria-hidden className="size-4.5" strokeWidth={TRAIT} />Découvrir L’Envol 360°</a>
          </div>
          <p className="mt-7 text-sm text-white/85">Sans engagement · Réponse {siteConfig.delaiReponse}</p>
          <div aria-hidden="true" data-allow-overflow className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
            <div data-parallaxe="-35" className="halo halo-cyan top-0 right-0 w-[min(40rem,90%)]" />
            <div data-parallaxe="-15" className="absolute bottom-6 left-6 w-24 opacity-90 md:bottom-10 md:left-12 md:w-36">
              <Plumes dessin planent className="w-full" />
            </div>
            <div data-parallaxe="-50" className="absolute top-8 right-8 w-14 opacity-50 md:top-12 md:right-16 md:w-20">
              <Plumes dessin className="w-full text-white" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
