import Image from "next/image";
import plumes from "@/public/images/visuels/plumes.webp";

/** Respiration visuelle sous Expertise : trois plumes de verre en pleine largeur, en parallaxe. Purement décoratif. */
export function BandeauPlumes() {
  return (
    <div data-bandeau-plumes aria-hidden="true" data-allow-overflow className="fondu-bandeau relative h-52 overflow-clip md:h-64 lg:h-80">
      <div data-parallaxe="-12" className="absolute inset-x-0 -top-[10%] h-[120%]">
        <Image src={plumes} alt="" fill sizes="100vw" className="object-cover object-[50%_45%]" />
      </div>
    </div>
  );
}
