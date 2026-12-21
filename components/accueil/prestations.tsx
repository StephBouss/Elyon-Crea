"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Prestation } from "@/lib/content/expertises";

/** Puce = point cyan de la charte ; le libellé passe en magenta quand l’infobulle est ouverte. */
// Zone de 44 px au doigt ; plus serrée à la souris (pointer-fine) pour garder des cartes compactes.
const BOUTON = "flex min-h-11 w-full items-center gap-2.5 rounded-sm py-1.5 text-left text-base text-ink-muted pointer-fine:min-h-8 pointer-fine:py-1 pointer-fine:text-sm transition-colors before:size-1.5 before:shrink-0 before:rounded-full before:bg-cyan before:content-[''] hover:text-magenta-text-dark aria-expanded:text-magenta-text-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan";
const INFOBULLE = "theme-sombre absolute bottom-full left-0 z-20 mb-2 w-[min(100%,18rem)] rounded-xl border border-white/10 bg-raised px-4 py-3 text-sm leading-relaxed text-on-dark after:absolute after:top-full after:left-5 after:border-[6px] after:border-transparent after:border-t-raised after:content-['']";

export function Prestations({ items }: { items: Prestation[] }) {
  const [active, activer] = useState<{ index: number; epingle: boolean } | null>(null);
  const liste = useRef<HTMLUListElement>(null);
  const prefixe = useId();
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
            <p id={id} className={INFOBULLE} hidden={!ouvert}>{desc}</p>
          </li>
        );
      })}
    </ul>
  );
}
