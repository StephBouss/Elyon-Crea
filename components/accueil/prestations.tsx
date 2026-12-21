"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { Prestation } from "@/lib/content/expertises";
import { cn } from "@/lib/utils";

/** Puce = point cyan de la charte ; le libellé passe en magenta quand l’infobulle est ouverte. */
// Zone de 44 px au doigt ; plus serrée à la souris (pointer-fine) pour garder des cartes compactes.
const BOUTON = "flex min-h-11 w-full items-center gap-2.5 rounded-sm py-1.5 text-left text-base text-ink-muted pointer-fine:min-h-8 pointer-fine:py-1 pointer-fine:text-sm transition-colors before:size-1.5 before:shrink-0 before:rounded-full before:bg-cyan before:content-[''] hover:text-magenta-text-dark aria-expanded:text-magenta-text-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan";
const INFOBULLE = "theme-sombre absolute left-0 z-20 w-[min(100%,18rem)] rounded-xl border border-white/10 bg-raised px-4 py-3 text-sm leading-relaxed text-on-dark after:absolute after:left-5 after:border-[6px] after:border-transparent after:content-['']";
/** L’infobulle s’ouvre dessous (le titre de la carte reste visible), ou dessus si elle débordait jusqu’au titre de la carte suivante. */
const DESSOUS = "top-full mt-2 after:bottom-full after:border-b-raised";
const DESSUS = "bottom-full mb-2 after:top-full after:border-t-raised";

export function Prestations({ items }: { items: Prestation[] }) {
  const [active, activer] = useState<{ index: number; epingle: boolean } | null>(null);
  const [dessus, placerDessus] = useState(false);
  const liste = useRef<HTMLUListElement>(null);
  const prefixe = useId();
  const index = active?.index;
  useLayoutEffect(() => {
    if (index === undefined || !liste.current) return;
    const li = liste.current.children[index] as HTMLElement;
    const hauteur = li.querySelector("p")!.offsetHeight + 8;
    const { top, bottom, left, right } = li.getBoundingClientRect();
    // Titres de toutes les cartes de la section : l’infobulle ne doit en masquer aucun.
    const titres = Array.from(li.closest("section")?.querySelectorAll("h3") ?? [], (h) => h.getBoundingClientRect());
    const masque = (haut: number, bas: number) =>
      titres.some((t) => t.left < right && t.right > left && t.top < bas && t.bottom > haut);
    placerDessus(masque(bottom, bottom + hauteur) && !masque(top - hauteur, top));
  }, [index]);
  useEffect(() => {
    if (!active) return;
    const fermerDehors = (e: PointerEvent) => { if (!liste.current?.contains(e.target as Node)) activer(null); };
    const fermerSurEchap = (e: KeyboardEvent) => { if (e.key === "Escape") activer(null); };
    document.addEventListener("pointerdown", fermerDehors);
    document.addEventListener("keydown", fermerSurEchap);
    return () => {
      document.removeEventListener("pointerdown", fermerDehors);
      document.removeEventListener("keydown", fermerSurEchap);
    };
  }, [active]);

  return (
    <ul ref={liste} className="mt-4 border-t border-line pt-2">
      {items.map(({ label, desc }, index) => {
        const ouvert = active?.index === index;
        const id = prefixe + "-" + index;
        return (
          <li key={label} className="relative"
            onPointerEnter={(e) => { if (e.pointerType === "mouse" && !active?.epingle) activer({ index, epingle: false }); }}
            onPointerLeave={() => { if (!active?.epingle) activer(null); }}>
            <button type="button" className={BOUTON} aria-expanded={ouvert} aria-controls={id} aria-describedby={ouvert ? id : undefined}
              onBlur={() => activer(null)}
              onClick={() => activer(ouvert && active.epingle ? null : { index, epingle: true })}>
              {label}
            </button>
            <p id={id} className={cn(INFOBULLE, ouvert && dessus ? DESSUS : DESSOUS)} hidden={!ouvert}>{desc}</p>
          </li>
        );
      })}
    </ul>
  );
}
