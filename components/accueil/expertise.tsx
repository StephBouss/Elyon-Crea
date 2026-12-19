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
        <div data-cascade className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">{POLES.map(({ icone: Icone, titre, sousTitre, items }, i) => (
          // focus-within : la carte active passe au-dessus de ses voisines pour ne pas masquer l’infobulle.
          <article key={titre} className="carte-lumineuse relative min-w-0 rounded-2xl border border-line bg-surface p-6 hover:z-10 focus-within:z-10 md:p-8">
            <span aria-hidden className="absolute top-6 right-6 font-display text-sm font-semibold text-ink-muted md:top-8 md:right-8">{String(i + 1).padStart(2, "0")}</span>
            <span className={cn(
              "mb-6 grid size-12 place-items-center rounded-xl",
              i % 2 === 0 ? "bg-magenta-soft text-magenta" : "bg-cyan/15 text-cyan-text",
            )}>
              <Icone aria-hidden className="size-6" strokeWidth={1.75} />
            </span>
            <h3 className="text-subheading pe-8 text-ink">{titre}</h3>
            {sousTitre && <p className="mt-1 text-sm font-medium text-cyan-text">{sousTitre}</p>}
            <Prestations items={items} />
          </article>
        ))}</div>
      </div>
    </section>
  );
}
