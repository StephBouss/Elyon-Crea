"use client";

import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

const tous = <T extends Element = HTMLElement>(selecteur: string) => gsap.utils.toArray<T>(selecteur);

/**
 * Chef d'orchestre des animations de l'accueil. Les sections restent rendues côté serveur
 * et se contentent de poser des attributs :
 * - `data-titre` : mots révélés depuis un masque ;
 * - `data-cascade` : les enfants directs apparaissent l'un après l'autre ;
 * - `data-apparition` : un bloc glisse et apparaît ;
 * - `data-parallaxe="-30"` : déplacement vertical (en %) lié au défilement (halos, plumes) ;
 * - `data-trait` : ligne qui se trace (vertical sur grand écran, horizontal sinon) ;
 * - `data-plumes` : les trois plumes se dessinent ;
 * - `data-magnetique` : le bouton suit légèrement la souris ;
 * - `data-inclinaison` : l'objet 3D s'incline légèrement vers la souris (6° au plus) ;
 * - `.carte-lumineuse` : la bordure s'allume à l'endroit de la souris.
 * Avec « réduire les animations », tout est affiché immédiatement, sans mouvement.
 * Seuls transform et opacity sont animés : rien ne décale la mise en page.
 */
export function AnimationsAccueil() {
  useGSAP(() => {
    // Lumière des cartes : simple suivi de la souris, sans mouvement.
    const suivre = (e: PointerEvent) => {
      const carte = (e.target as Element | null)?.closest<HTMLElement>(".carte-lumineuse");
      if (!carte) return;
      const r = carte.getBoundingClientRect();
      carte.style.setProperty("--x", `${e.clientX - r.left}px`);
      carte.style.setProperty("--y", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", suivre, { passive: true });

    const mm = gsap.matchMedia();
    mm.add({
      anime: "(prefers-reduced-motion: no-preference)",
      grand: "(min-width: 1024px)",
      souris: "(hover: hover) and (pointer: fine)",
    }, (contexte) => {
      const { anime, grand, souris } = contexte.conditions as Record<string, boolean>;
      if (!anime) return;
      const nettoyages: (() => void)[] = [];

      for (const titre of tous("[data-titre]")) {
        const decoupe = SplitText.create(titre, { type: "words", mask: "words", aria: "none" });
        gsap.from(decoupe.words, {
          yPercent: 115, duration: 0.8, ease: "power4.out", stagger: 0.045,
          scrollTrigger: { trigger: titre, start: "top 88%", once: true },
          // Le titre retrouve son texte d'origine une fois révélé.
          onComplete: () => decoupe.revert(),
        });
      }

      for (const groupe of tous("[data-cascade]")) {
        gsap.from(groupe.children, {
          y: 36, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity",
          scrollTrigger: { trigger: groupe, start: "top 86%", once: true },
        });
      }

      for (const bloc of tous("[data-apparition]")) {
        gsap.from(bloc, {
          y: 28, opacity: 0, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity",
          scrollTrigger: { trigger: bloc, start: "top 88%", once: true },
        });
      }

      for (const element of tous("[data-parallaxe]")) {
        gsap.fromTo(element, { yPercent: 0 }, {
          yPercent: Number(element.dataset.parallaxe) || -20, ease: "none",
          scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        });
      }

      for (const trait of tous("[data-trait]")) {
        gsap.fromTo(trait, grand ? { scaleY: 0, scaleX: 1 } : { scaleX: 0, scaleY: 1 }, {
          scaleX: 1, scaleY: 1, ease: "none",
          scrollTrigger: { trigger: trait.parentElement, start: "top 80%", end: "bottom 55%", scrub: 0.6 },
        });
      }

      for (const plumes of tous("[data-plumes]")) {
        gsap.fromTo(plumes.querySelectorAll("path"), { strokeDasharray: 1, strokeDashoffset: 1 }, {
          strokeDashoffset: 0, duration: 0.9, ease: "power2.out", stagger: 0.15,
          scrollTrigger: { trigger: plumes, start: "top 92%", once: true },
        });
      }

      if (souris) {
        for (const bouton of tous("[data-magnetique]")) {
          const x = gsap.quickTo(bouton, "x", { duration: 0.5, ease: "power3.out" });
          const y = gsap.quickTo(bouton, "y", { duration: 0.5, ease: "power3.out" });
          const attirer = (e: PointerEvent) => {
            const r = bouton.getBoundingClientRect();
            x((e.clientX - r.left - r.width / 2) * 0.25);
            y((e.clientY - r.top - r.height / 2) * 0.35);
          };
          const relacher = () => { x(0); y(0); };
          bouton.addEventListener("pointermove", attirer);
          bouton.addEventListener("pointerleave", relacher);
          nettoyages.push(() => {
            bouton.removeEventListener("pointermove", attirer);
            bouton.removeEventListener("pointerleave", relacher);
          });
        }
        for (const objet of tous("[data-inclinaison]")) {
          gsap.set(objet, { transformPerspective: 900 });
          const rx = gsap.quickTo(objet, "rotationX", { duration: 0.8, ease: "power3.out" });
          const ry = gsap.quickTo(objet, "rotationY", { duration: 0.8, ease: "power3.out" });
          const pencher = (e: PointerEvent) => {
            const r = objet.getBoundingClientRect();
            // -0,5 à 0,5 de part et d'autre du centre → ± 6°.
            ry(((e.clientX - r.left) / r.width - 0.5) * 12);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
          };
          const redresser = () => { rx(0); ry(0); };
          objet.addEventListener("pointermove", pencher);
          objet.addEventListener("pointerleave", redresser);
          nettoyages.push(() => {
            objet.removeEventListener("pointermove", pencher);
            objet.removeEventListener("pointerleave", redresser);
          });
        }
      }

      // Les images et polices peuvent changer la hauteur des sections après le premier calcul.
      const recalculer = () => ScrollTrigger.refresh();
      window.addEventListener("load", recalculer);
      nettoyages.push(() => window.removeEventListener("load", recalculer));
      return () => nettoyages.forEach((nettoyer) => nettoyer());
    });

    return () => {
      document.removeEventListener("pointermove", suivre);
      mm.revert();
    };
  });

  return <div aria-hidden="true" className="grain" />;
}
