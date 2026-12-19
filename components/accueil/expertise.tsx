import { POLES } from "@/lib/content/expertises";
import { cn } from "@/lib/utils";
import { Prestations } from "./prestations";
import { Plumes } from "./plumes";
import { CONTENEUR, SECTION, TitreSection } from "./titre-section";

/** Seul grand bloc clair de l'accueil : il fait respirer la page entre deux sections sombres. */
export function Expertise() {
  return (
    <section id="services" className={cn(SECTION, "theme-clair relative isolate bg-surface-alt")} aria-labelledby="services-titre">
      <Plumes dessin planent className="absolute top-12 right-5 w-16 md:top-20 md:right-12 md:w-24" />
      <div className={CONTENEUR}>
        <TitreSection clair id="services-titre" label="Notre expertise" titre="Une agence 360°, un seul partenaire." accent="un seul partenaire."
          texte="De la stratégie à la mesure des résultats, nous couvrons l’intégralité de votre communication." />
        {/* Cartes compactes : 4 par ligne sur PC (3 lignes pour 11 pôles), 3 sur petit PC, 2 sur tablette. */}
        <div data-cascade className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{POLES.map(({ icone: Icone, titre, sousTitre, items }, i) => (
          // focus-within : la carte active passe au-dessus de ses voisines pour ne pas masquer l’infobulle.
          <article key={titre} className="carte-lumineuse relative min-w-0 rounded-2xl border border-line bg-surface p-5 hover:z-10 focus-within:z-10">
            <span aria-hidden className="absolute top-5 right-5 font-display text-xs font-semibold text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
            <span className={cn(
              "mb-4 grid size-10 place-items-center rounded-xl",
              i % 2 === 0 ? "bg-magenta-soft text-magenta" : "bg-cyan/15 text-cyan-text",
            )}>
              <Icone aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <h3 className="pe-6 font-display text-base leading-snug font-semibold text-ink">{titre}</h3>
            {sousTitre && <p className="mt-0.5 text-xs font-medium text-cyan-text">{sousTitre}</p>}
            <Prestations items={items} />
          </article>
        ))}</div>
      </div>
    </section>
  );
}
