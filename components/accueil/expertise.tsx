import { POLES } from "@/lib/content/expertises";
import { cn } from "@/lib/utils";
import { Prestations } from "./prestations";
import { Plumes } from "./plumes";
import { CONTENEUR, SECTION, TitreSection } from "./titre-section";

/** Expertise sur fond sombre, cartes en « verre sombre » (Lot 4d) ; le bandeau des métiers reste le seul bloc clair. */
export function Expertise() {
  return (
    <section id="services" className={cn(SECTION, "relative isolate")} aria-labelledby="services-titre">
      <Plumes dessin planent className="absolute top-12 right-5 w-16 md:top-20 md:right-12 md:w-24" />
      <div className={CONTENEUR}>
        <TitreSection id="services-titre" label="Notre expertise" titre="Une agence 360°, un seul partenaire." accent="un seul partenaire."
          texte="De la stratégie à la mesure des résultats, nous couvrons l’intégralité de votre communication." />
        {/* Cartes compactes : 4 par ligne sur PC, 3 sur petit PC, 2 sur tablette. 11 pôles ne remplissent pas
            la dernière ligne : elle est centrée (flex-wrap) pour ne laisser aucun trou d’un seul côté. */}
        <div data-cascade className="flex flex-wrap justify-center gap-4">{POLES.map(({ icone: Icone, titre, sousTitre, items }, i) => (
          // focus-within : la carte active passe au-dessus de ses voisines pour ne pas masquer l’infobulle.
          <article key={titre} className="carte-lumineuse relative w-full min-w-0 rounded-2xl sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] xl:w-[calc((100%-3rem)/4)] border border-white/10 bg-white/[0.04] p-5 hover:z-10 focus-within:z-10">
            <span aria-hidden className="absolute top-5 right-5 font-display text-xs font-semibold text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
            <span className={cn(
              "mb-4 grid size-10 place-items-center rounded-xl",
              i % 2 === 0 ? "bg-magenta/20 text-magenta-text-dark" : "bg-cyan/15 text-cyan",
            )}>
              <Icone aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <h3 className="pe-6 font-display text-base leading-snug font-semibold text-ink">{titre}</h3>
            {sousTitre && <p className="mt-0.5 text-xs font-medium text-cyan">{sousTitre}</p>}
            <Prestations items={items} />
          </article>
        ))}</div>
      </div>
    </section>
  );
}
