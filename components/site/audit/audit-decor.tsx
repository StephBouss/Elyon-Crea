"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Les trois plumes cyan de la charte (§ 6). */
export function Plumes(props: React.ComponentProps<"svg"> & { "data-plume"?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 64 80" fill="none" {...props}>
      <g stroke="currentColor" strokeWidth="7" strokeLinecap="round">
        <path d="M42 12 54 6" />
        <path d="M28 34 54 21" />
        <path d="M8 66 52 44" />
      </g>
    </svg>
  );
}

/**
 * Décor lumineux de la page Audit : halos magenta/cyan très diffus qui dérivent lentement,
 * plumes cyan en parallaxe. Purement décoratif (transform/opacity), figé si l'utilisateur
 * préfère réduire les animations.
 */
export function AuditDecor() {
  const racine = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to("[data-halo='magenta']", { xPercent: 12, yPercent: 10, duration: 14, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to("[data-halo='cyan']", { xPercent: -14, yPercent: -8, duration: 17, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.utils.toArray<HTMLElement>("[data-plume]").forEach((el, i) => {
        gsap.to(el, {
          yPercent: i % 2 ? -60 : 45,
          rotate: i % 2 ? -6 : 8,
          ease: "none",
          scrollTrigger: { trigger: racine.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, { scope: racine });

  return (
    <div ref={racine} aria-hidden data-allow-overflow className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div
        data-halo="magenta"
        className="absolute -top-40 -left-40 size-[36rem] rounded-full bg-[radial-gradient(closest-side,var(--color-magenta-dark),transparent)] opacity-30 md:size-[48rem]"
      />
      <div
        data-halo="cyan"
        className="absolute top-[40%] -right-48 size-[32rem] rounded-full bg-[radial-gradient(closest-side,var(--color-cyan),transparent)] opacity-[0.16] md:size-[44rem]"
      />
      <div className="absolute bottom-0 left-1/3 size-[28rem] rounded-full bg-[radial-gradient(closest-side,var(--color-magenta),transparent)] opacity-20" />
      <Plumes className="absolute top-36 right-[6%] hidden w-16 text-cyan opacity-60 lg:block" data-plume />
      <Plumes className="absolute bottom-[18%] left-[4%] w-10 text-cyan opacity-40 md:w-14" data-plume />
    </div>
  );
}
