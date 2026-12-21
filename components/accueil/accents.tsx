import Image from "next/image";
import plume1 from "@/public/images/visuels/plume-1.webp";
import plume2 from "@/public/images/visuels/plume-2.webp";
import { cn } from "@/lib/utils";

const PLUMES = { 1: plume1, 2: plume2 } as const;
/** Accents réservés aux grands écrans, où il reste de la place hors du texte. Le parent doit être `relative isolate`. */
const ACCENT = "pointer-events-none absolute -z-10 hidden xl:block";

/** Plume de verre isolée qui flotte en marge d'une section. Décorative. */
export function AccentPlume({ numero, className, parallaxe = -40 }: { numero: 1 | 2; className?: string; parallaxe?: number }) {
  return (
    <div data-accent aria-hidden="true" data-allow-overflow data-parallaxe={parallaxe} className={cn(ACCENT, className)}>
      <div className="objet-flottant">
        <Image src={PLUMES[numero]} alt="" sizes="8rem" className="fondu-bords h-auto w-full" />
      </div>
    </div>
  );
}

/** Petite sphère chrome dessinée en CSS. Décorative. */
export function SphereChrome({ className, parallaxe = -60 }: { className?: string; parallaxe?: number }) {
  return (
    <div data-accent aria-hidden="true" data-allow-overflow data-parallaxe={parallaxe} className={cn(ACCENT, className)}>
      <div className="sphere-chrome w-full" />
    </div>
  );
}
