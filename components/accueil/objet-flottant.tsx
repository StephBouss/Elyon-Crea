import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

/**
 * Grand objet 3D en verre (image fixe) qui flotte doucement, suit le défilement et s'incline vers la souris.
 * Composant serveur : les mouvements sont posés par AnimationsAccueil (data-parallaxe, data-inclinaison)
 * et par la classe .objet-flottant (effets.css). Avec « réduire les animations », il reste immobile.
 */
export function ObjetFlottant({ image, alt, sizes, className, parallaxe = -8, inclinaison = true }: {
  image: StaticImageData;
  /** Texte alternatif ; vide si l'image est purement décorative. */
  alt: string;
  sizes: string;
  className?: string;
  parallaxe?: number;
  inclinaison?: boolean;
}) {
  return (
    <div
      data-objet-3d
      data-parallaxe={parallaxe}
      data-inclinaison={inclinaison || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn("relative", className)}
    >
      <div className="objet-flottant">
        <Image src={image} alt={alt} sizes={sizes} className="fondu-bords h-auto w-full" />
      </div>
    </div>
  );
}
