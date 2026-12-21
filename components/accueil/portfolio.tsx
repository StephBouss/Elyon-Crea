import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Realisation } from "@/lib/content/types";
import { REALISATION_PLACEHOLDER } from "@/lib/content/static";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/site/icons/brand-icons";
import { SphereChrome } from "./accents";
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
// 4 projets s'affichent en 2 × 2 sur PC : de grandes captures, plus lisibles qu'une ligne de 3 + 1 orpheline.
const grillePour = (n: number) => (n % 3 === 0 ? GRILLE : "grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2");

function CarteProjet({ titre, categorie, src, resultat, illustration, lien }: {
  titre: string; categorie: string; src: string; resultat?: string; illustration?: boolean; lien?: string | null;
}) {
  const contenu = (
    <>
      <div className="relative aspect-16/10 overflow-clip rounded-3xl border border-white/10 bg-raised">
        <Image src={src} alt="" fill sizes="(min-width: 1280px) 600px, (min-width: 640px) 46vw, 92vw"
          className="object-cover object-top transition-transform duration-700 ease-premium group-hover:scale-[1.04] motion-reduce:transition-none" />
        {/* Badges à gauche : le bouton WhatsApp flottant occupe le coin inférieur droit de l’écran. */}
        {(resultat || illustration) && (
          <span className={cn("absolute left-4 max-w-[calc(100%-2rem)]", lien ? "top-4" : "bottom-4", "rounded-full border border-white/15 bg-deep/70 px-3 py-1 text-xs font-medium text-on-dark backdrop-blur-md")}>
            {illustration ? "Illustration" : resultat}
          </span>
        )}
        {lien && (
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-magenta px-3.5 py-1.5 text-xs font-semibold text-white transition-transform duration-300 group-hover:-translate-y-0.5">
            Voir le site <span className="sr-only">(nouvel onglet)</span>
            <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={2.25} />
          </span>
        )}
      </div>
      <div className="mt-4 px-1">
        <p className="text-sm font-semibold text-accent">{categorie}</p>
        <h3 className="text-subheading mt-1 text-ink">{titre}</h3>
        {lien && <p className="mt-1 text-sm break-words text-ink-muted transition-colors group-hover:text-white">{new URL(lien).hostname.replace(/^www\./, "")}</p>}
      </div>
    </>
  );
  return (
    <article className="group min-w-0">
      {lien ? (
        <a href={lien} target="_blank" rel="noopener noreferrer"
          className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan">{contenu}</a>
      ) : contenu}
    </article>
  );
}

function ProjetPublie({ projet }: { projet: Realisation }) {
  return <CarteProjet titre={projet.titre} categorie={projet.categorie} src={projet.imageUrl} lien={projet.lien}
    resultat={projet.resultat} illustration={projet.imageUrl === REALISATION_PLACEHOLDER} />;
}

export function Portfolio({ projets }: { projets: Realisation[] }) {
  const whatsapp = buildWhatsAppLink(siteConfig.whatsappNumero, "Bonjour Elyon Créa, je souhaite recevoir votre portfolio.");
  return (
    <section id="realisations" className={SECTION + " relative isolate bg-deep-2"} aria-labelledby="realisations-titre">
      <div className={CONTENEUR}>
        <TitreSection id="realisations-titre" label="Réalisations" titre="Des résultats qui parlent d’eux-mêmes" accent="d’eux-mêmes"
          texte={projets.length
            ? "Une sélection de sites livrés à nos clients. Cliquez sur un projet pour le visiter."
            : "Ces visuels illustrent nos domaines d’intervention. Écrivez-nous pour recevoir une sélection de projets."} />
        <div data-cascade className={projets.length ? grillePour(Math.min(projets.length, 6)) : GRILLE}>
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
            {/* WhatsApp plutôt qu’un lien e-mail, souvent sans effet sur téléphone ; à défaut, la page d’audit. */}
            {whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-ghost max-sm:w-full">
                <WhatsAppIcon className="size-4.5" />Recevoir notre portfolio<span className="sr-only"> sur WhatsApp (nouvel onglet)</span>
              </a>
            ) : (
              <Link href="/audit-gratuit" className="btn-ghost max-sm:w-full">Recevoir notre portfolio</Link>
            )}
          </div>
        )}
      </div>
      <SphereChrome className="top-24 right-[8%] w-14" />
    </section>
  );
}
