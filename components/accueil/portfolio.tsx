import Image from "next/image";
import type { Realisation } from "@/lib/content/types";
import { REALISATION_PLACEHOLDER } from "@/lib/content/static";
import { siteConfig } from "@/lib/site-config";
import { CONTENEUR, SECTION, TitreSection } from "./titre-section";

const domaines = [
  { image: "branding", categorie: "Branding & Print", titre: "Identités visuelles et papeterie" },
  { image: "digital", categorie: "Marketing digital", titre: "Campagnes sur les réseaux sociaux" },
  { image: "web", categorie: "Web & Développement", titre: "Sites vitrines et e-commerce" },
  { image: "terrain", categorie: "BTL & Activation", titre: "Dispositifs sur le terrain" },
  { image: "video", categorie: "Production vidéo", titre: "Films et spots de marque" },
  { image: "strategie", categorie: "Stratégie & Conseil", titre: "Plans de communication" },
];

const GRILLE = "grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3";

function CarteProjet({ titre, categorie, src, resultat, illustration }: {
  titre: string; categorie: string; src: string; resultat?: string; illustration?: boolean;
}) {
  return (
    <article className="group min-w-0">
      <div className="relative aspect-4/3 overflow-clip rounded-3xl bg-raised">
        <Image src={src} alt="" fill sizes="(min-width: 1280px) 400px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
          className="object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.06] motion-reduce:transition-none" />
        {(resultat || illustration) && (
          <span className="absolute bottom-4 left-4 max-w-[calc(100%-2rem)] rounded-full border border-white/15 bg-deep/70 px-3 py-1 text-xs font-medium text-on-dark backdrop-blur-md">
            {illustration ? "Illustration" : resultat}
          </span>
        )}
      </div>
      <div className="mt-4 px-1">
        <p className="text-sm font-semibold text-accent">{categorie}</p>
        <h3 className="text-subheading mt-1 text-ink">{titre}</h3>
      </div>
    </article>
  );
}

function ProjetPublie({ projet }: { projet: Realisation }) {
  return <CarteProjet titre={projet.titre} categorie={projet.categorie} src={projet.imageUrl}
    resultat={projet.resultat} illustration={projet.imageUrl === REALISATION_PLACEHOLDER} />;
}

export function Portfolio({ projets }: { projets: Realisation[] }) {
  return (
    <section id="realisations" className={SECTION + " bg-deep-2"} aria-labelledby="realisations-titre">
      <div className={CONTENEUR}>
        <TitreSection id="realisations-titre" label="Réalisations" titre="Des résultats qui parlent d’eux-mêmes" accent="d’eux-mêmes"
          texte={projets.length
            ? "Découvrez une sélection de projets livrés pour des marques gabonaises et panafricaines."
            : "Ces visuels illustrent nos domaines d’intervention. Écrivez-nous pour recevoir une sélection de projets."} />
        <div data-cascade className={GRILLE}>
          {projets.length ? projets.slice(0, 6).map((p) => <ProjetPublie key={p.id} projet={p} />) :
            domaines.map((d) => <CarteProjet key={d.image} titre={d.titre} categorie={d.categorie} illustration src={`/images/domaines/${d.image}.webp`} />)}
        </div>
        {projets.length > 6 ? (
          <details className="mt-12 text-center">
            <summary className="btn-ghost cursor-pointer list-none [&::-webkit-details-marker]:hidden">Tous nos projets ({projets.length})</summary>
            <div className={GRILLE + " mt-10 text-left"}>{projets.slice(6).map((p) => <ProjetPublie key={p.id} projet={p} />)}</div>
          </details>
        ) : (
          <div className="mt-12 flex justify-center">
            <a href={`mailto:${siteConfig.email}?subject=Demande%20de%20portfolio`} className="btn-ghost max-sm:w-full">Recevoir notre portfolio</a>
          </div>
        )}
      </div>
    </section>
  );
}
