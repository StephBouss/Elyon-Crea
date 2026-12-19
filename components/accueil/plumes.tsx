import { cn } from "@/lib/utils";

/**
 * Les trois plumes cyan du colibri (charte § 6) : filigrane, coin de visuel, séparateur.
 * `dessin` : les traits se dessinent à l'apparition ; `planent` : elles flottent doucement.
 * Purement décoratives, donc masquées aux lecteurs d'écran.
 */
export function Plumes({ className, dessin = false, planent = false }: {
  className?: string;
  dessin?: boolean;
  planent?: boolean;
}) {
  return (
    <svg viewBox="0 0 64 72" fill="none" aria-hidden="true" focusable="false" data-plumes={dessin || undefined}
      className={cn("pointer-events-none text-cyan", planent && "plumes-planent", className)}>
      <g stroke="currentColor" strokeWidth="6.5" strokeLinecap="round">
        <path pathLength={1} d="M41 11 52 5" />
        <path pathLength={1} d="M27 30 52 17" />
        <path pathLength={1} d="M9 56 51 33" />
      </g>
    </svg>
  );
}

/**
 * Couche de lumière d'une section : halos diffus en parallaxe, rognés au cadre de la section.
 * À placer en DERNIER enfant d'une section `relative isolate`.
 */
export function Lumieres({ halos }: {
  halos: { couleur: "magenta" | "cyan"; className: string; parallaxe?: number }[];
}) {
  return (
    <div aria-hidden="true" data-allow-overflow className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
      {halos.map(({ couleur, className, parallaxe = -25 }, i) => (
        <div key={i} data-parallaxe={parallaxe} className={cn("halo", couleur === "magenta" ? "halo-magenta" : "halo-cyan", className)} />
      ))}
    </div>
  );
}
