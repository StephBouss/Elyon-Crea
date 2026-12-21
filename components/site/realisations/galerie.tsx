"use client";

import Image from "next/image";
import { ArrowUpRight, Play } from "lucide-react";
import { useState } from "react";
import type { Metier } from "@/lib/content/metiers";
import type { Realisation } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export type ProjetGalerie = Realisation & { metier: Metier };

const TOUS = "Tous";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan";

// 3 colonnes pour une grande sélection ou un multiple de 3 ; sinon 2, pour éviter une carte orpheline.
const grille = (n: number) => cn(
  "grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-2",
  (n > 6 || n % 3 === 0) && "xl:grid-cols-3",
);

/** Le film n'est téléchargé qu'au clic, pour ménager les données mobiles. */
function LecteurVideo({ src, affiche, titre }: { src: string; affiche: string; titre: string }) {
  const [lecture, setLecture] = useState(false);
  if (lecture) {
    return (
      <video src={src} poster={affiche} controls autoPlay playsInline aria-label={titre}
        ref={(video) => video?.focus({ preventScroll: true })}
        className="absolute inset-0 size-full bg-black object-contain" />
    );
  }
  return (
    <button type="button" onClick={() => setLecture(true)} aria-label={`Lire la vidéo : ${titre}`}
      className="absolute inset-0 grid size-full cursor-pointer place-items-center rounded-3xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cyan">
      <span className="grid size-16 place-items-center rounded-full bg-magenta text-white transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none">
        <Play aria-hidden className="ml-1 size-7 fill-current" strokeWidth={1.5} />
      </span>
    </button>
  );
}

function CarteProjet({ projet }: { projet: ProjetGalerie }) {
  const { titre, categorie, description, imageUrl, lien, video, resultat } = projet;
  const domaine = lien ? new URL(lien).hostname.replace(/^www\./, "") : null;
  const visuel = (
    <div className="relative aspect-16/10 overflow-clip rounded-3xl border border-white/10 bg-raised">
      <Image src={imageUrl} alt="" fill sizes="(min-width: 1280px) 600px, (min-width: 1024px) 46vw, 92vw"
        className="object-cover object-top transition-transform duration-700 ease-premium group-hover:scale-[1.04] motion-reduce:transition-none" />
      {resultat && (
        <span className="absolute bottom-4 left-4 max-w-[calc(100%-2rem)] rounded-full border border-white/15 bg-deep/70 px-3 py-1 text-xs font-medium text-on-dark backdrop-blur-md">
          {resultat}
        </span>
      )}
      {video && <LecteurVideo src={video} affiche={imageUrl} titre={titre} />}
    </div>
  );
  const texte = (
    <div className="mt-5 px-1">
      <p className="text-sm font-semibold text-accent">{categorie}</p>
      <h2 className="text-subheading mt-1 text-ink">{titre}</h2>
      {description && <p className="mt-2 text-pretty text-ink-muted">{description}</p>}
      {lien && (
        <p className="mt-4 inline-flex max-w-full items-center gap-1.5 font-semibold text-magenta-text-dark">
          <span className="min-w-0 break-words">Voir le site <span className="font-normal text-ink-muted">· {domaine}</span></span>
          <span className="sr-only">(nouvel onglet)</span>
          <ArrowUpRight aria-hidden className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2.25} />
        </p>
      )}
    </div>
  );
  return (
    <article className="group min-w-0">
      {lien ? (
        <a href={lien} target="_blank" rel="noopener noreferrer" className={cn("block rounded-3xl", FOCUS)}>{visuel}{texte}</a>
      ) : <>{visuel}{texte}</>}
    </article>
  );
}

/** Galerie des réalisations. Les filtres n'apparaissent qu'à partir de 2 métiers représentés. */
export function GalerieRealisations({ projets, metiers }: { projets: ProjetGalerie[]; metiers: Metier[] }) {
  const [actif, setActif] = useState<Metier | typeof TOUS>(TOUS);
  const visibles = actif === TOUS ? projets : projets.filter((p) => p.metier === actif);

  return (
    <>
      {metiers.length >= 2 && (
        // Sur mobile, les filtres défilent au doigt à l'intérieur de leur bande, jamais la page.
        <div data-allow-overflow className="-mx-5 mb-10 overflow-x-auto px-5 md:mx-0 md:mb-14 md:px-0">
          <div role="group" aria-label="Filtrer par métier" className="flex w-max gap-2 md:w-auto md:flex-wrap">
            {[TOUS, ...metiers].map((m) => (
              <button key={m} type="button" aria-pressed={actif === m} onClick={() => setActif(m as Metier)}
                className={cn(
                  "min-h-11 shrink-0 rounded-full border px-5 text-sm font-semibold whitespace-nowrap transition-colors",
                  actif === m ? "border-magenta bg-magenta text-white" : "border-line text-ink-muted hover:border-ink-muted hover:text-ink",
                  FOCUS,
                )}>
                {m}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">{visibles.length} projet{visibles.length > 1 ? "s" : ""} affiché{visibles.length > 1 ? "s" : ""}</p>
      <div className={grille(visibles.length)}>
        {visibles.map((p) => <CarteProjet key={p.id} projet={p} />)}
      </div>
    </>
  );
}
