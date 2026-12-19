import { cn } from "@/lib/utils";

/** Largeur et marges communes à toutes les sections. */
export const CONTENEUR = "mx-auto w-full max-w-7xl px-5 md:px-10";
/** Rythme vertical des sections. */
export const SECTION = "py-20 md:py-28 lg:py-32";
/** Grand titre de section : Montserrat 700, très présent, y compris sur mobile. */
export const GRAND_TITRE = "font-display text-[clamp(2.125rem,5.4vw,4rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance text-ink";

/**
 * Surtitre de la charte : capitales Montserrat, précédées d'un point cyan
 * (dessiné en CSS pour ne pas ajouter d'élément décoratif au DOM).
 */
export function Surtitre({ children, clair = false, className }: {
  children: React.ReactNode;
  clair?: boolean;
  className?: string;
}) {
  return (
    <p className={cn(
      "text-label inline-flex items-center gap-2.5 before:size-1.5 before:shrink-0 before:rounded-full before:bg-cyan before:content-['']",
      clair ? "text-magenta" : "text-magenta-text-dark",
      className,
    )}>
      {children}
    </p>
  );
}

/** Met en couleur un passage du titre, sans modifier le texte. */
export function AvecAccent({ texte, accent, clair = false }: { texte: string; accent?: string; clair?: boolean }) {
  const debut = accent ? texte.indexOf(accent) : -1;
  if (!accent || debut < 0) return <>{texte}</>;
  return (
    <>
      {texte.slice(0, debut)}
      <span className={clair ? "text-magenta" : "text-magenta-text-dark"}>{accent}</span>
      {texte.slice(debut + accent.length)}
    </>
  );
}

export function TitreSection({ id, label, titre, accent, texte, centre = true, clair = false, className }: {
  id: string;
  label: string;
  titre: string;
  accent?: string;
  texte?: string;
  centre?: boolean;
  clair?: boolean;
  className?: string;
}) {
  return (
    <header className={cn("mb-12 max-w-4xl md:mb-16", centre && "mx-auto text-center", className)}>
      <Surtitre clair={clair}>{label}</Surtitre>
      <h2 id={id} data-titre className={cn(GRAND_TITRE, "mt-5")}>
        <AvecAccent texte={titre} accent={accent} clair={clair} />
      </h2>
      {texte && (
        <p data-apparition className={cn("text-body-lg mt-6 text-pretty text-ink-muted", centre ? "mx-auto max-w-2xl" : "max-w-2xl")}>
          {texte}
        </p>
      )}
    </header>
  );
}
