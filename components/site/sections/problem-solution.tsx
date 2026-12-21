"use client";
import { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";
import { Reveal } from "@/components/site/motion/reveal";

const BENEFICES = [
  { titre: "Un seul interlocuteur", description: "Une équipe, un chef de projet, une vision d’ensemble." },
  { titre: "Cohérent partout", description: "Du logo au goodie, la même identité forte." },
];

/**
 * Problème → Solution.
 * PC (≥ 1024 px) : section épinglée, le trait se dessine, le problème s'efface
 * et la solution prend la place. En dessous ou en mouvement réduit : tout est
 * visible, empilé, sans épinglage.
 */
export function ProblemSolution() {
  const section = useRef<HTMLElement>(null);
  const trait = useRef<HTMLDivElement>(null);
  const probleme = useRef<HTMLDivElement>(null);
  const solution = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "+=120%",
          pin: true,
          scrub: 0.6,
        },
      });
      tl.fromTo(trait.current, { scaleX: 0 }, { scaleX: 1, duration: 0.4 })
        .to(probleme.current, { opacity: 0.15, y: -40, duration: 0.6 }, 0.4)
        .fromTo(solution.current, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.6 }, 0.4);
    });

    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        trait.current,
        { scaleX: 0 },
        {
          scaleX: 1, duration: 1, ease: "power2.out",
          scrollTrigger: { trigger: trait.current, start: "top 85%", once: true },
        },
      );
    });

    return () => mm.revert();
  }, { scope: section });

  // lg:py-12 au lieu de lg:py-40 : épinglée, la section doit tenir dans un écran de 900 px (contenu ≈ 800 px), sinon le bas de la solution est coupé.
  return (
    <section
      ref={section}
      id="probleme"
      aria-labelledby="probleme-titre"
      className="bg-canvas py-24 md:py-32 lg:flex lg:min-h-dvh lg:items-center lg:py-12"
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 md:px-10">
        <div className="grid gap-y-14 lg:grid-cols-2 lg:gap-x-24 lg:gap-y-16">
          <div ref={probleme}>
            <Reveal>
              <span className="text-label mb-5 block text-accent">Le problème</span>
              <h2 id="probleme-titre" className="text-heading-lg text-ink">
                Une image qui fait « amateur » fait fuir vos clients avant même de vous parler.
              </h2>
              <p className="text-body-lg mt-6 max-w-xl text-mist">
                On vous juge en 3 secondes. Un logo bricolé, un site absent, des visuels réseaux incohérents… et le client sérieux passe à côté, même si votre travail est excellent. Et jongler avec cinq prestataires différents ne donne qu’une image décousue et des délais qui s’éternisent.
              </p>
            </Reveal>
          </div>

          {/* Trait de marque : placé entre les deux blocs dans le DOM (mobile), remonté en première ligne sur PC. */}
          <div
            ref={trait}
            aria-hidden="true"
            className="h-px origin-left bg-gradient-to-r from-primary to-accent lg:order-first lg:col-span-2"
          />

          <div ref={solution}>
            <Reveal>
              <span className="text-label mb-5 block text-accent">Solution — L’Envol 360°</span>
              <h2 className="text-heading-lg text-ink">
                L’Envol 360° — votre marque complète, clé en main.
              </h2>
              <p className="text-body-lg mt-6 max-w-xl text-mist">
                Tout ce qu’il faut pour être vu, reconnu et choisi, réuni par une seule équipe créative. Vous validez, on exécute.
              </p>
              <ul className="mt-10 flex flex-col gap-6">
                {BENEFICES.map((b) => (
                  <li key={b.titre}>
                    <h3 className="text-subheading text-ink">{b.titre}</h3>
                    <p className="text-body-lg mt-1 text-mist">{b.description}</p>
                  </li>
                ))}
              </ul>
              <Link href="/#formules" className="btn-ghost mt-10 text-accent">
                Réservez votre offre
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
