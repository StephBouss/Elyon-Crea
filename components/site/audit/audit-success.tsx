"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { WhatsAppIcon } from "@/components/site/icons/brand-icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export function AuditSuccess({ nom, entreprise }: { nom: string; entreprise: string }) {
  const titre = useRef<HTMLHeadingElement>(null);
  const racine = useRef<HTMLDivElement>(null);
  useEffect(() => { titre.current?.focus(); }, []);
  const whatsapp = buildWhatsAppLink(
    siteConfig.whatsappNumero,
    `Bonjour Elyon Créa, je viens de demander un audit gratuit pour ${entreprise}.`,
  );

  // Coche qui se trace, cercle qui se dessine, onde lumineuse, puis le texte apparaît en cascade.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline()
        .from("[data-pastille]", { scale: 0.6, opacity: 0, duration: 0.5, ease: "back.out(1.7)" })
        .from("[data-cercle]", { strokeDashoffset: 151, duration: 0.6, ease: "power2.out" }, "<0.1")
        .from("[data-coche]", { strokeDashoffset: 36, duration: 0.4, ease: "power2.out" }, "-=0.2")
        .fromTo("[data-onde]", { scale: 0.8, opacity: 0.6 }, { scale: 1.8, opacity: 0, duration: 0.8, ease: "power2.out" }, "<")
        .from("[data-apparition]", { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.6");
    });
    return () => mm.revert();
  }, { scope: racine });

  return (
    <div ref={racine} className="py-2 md:py-6">
      <span data-pastille aria-hidden className="relative grid size-16 place-items-center rounded-full border border-magenta-dark/50 bg-magenta/20 text-magenta-text-dark">
        <span data-onde className="absolute inset-0 rounded-full border border-magenta-dark opacity-0" />
        <svg viewBox="0 0 56 56" className="size-14" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <circle data-cercle cx="28" cy="28" r="24" strokeWidth="1.5" strokeDasharray="151" strokeDashoffset="0" opacity="0.5" />
          <path data-coche d="M18 28.5l7 7 13-15" strokeWidth="2.5" strokeDasharray="36" strokeDashoffset="0" />
        </svg>
      </span>
      <p data-apparition className="text-label mt-8 flex items-center gap-2.5 text-magenta-text-dark">
        <span aria-hidden className="size-2 shrink-0 rounded-full bg-cyan shadow-[0_0_12px_var(--color-cyan)]" />
        Demande envoyée
      </p>
      <h2 data-apparition ref={titre} tabIndex={-1} className="text-heading mt-4 break-words text-ink outline-none">Merci {nom} !</h2>
      <p data-apparition className="text-body-lg mt-5 max-w-[36rem] text-ink-muted">
        Votre demande est bien reçue. Nous vous répondons {siteConfig.delaiReponse}.
        Un e-mail de confirmation vient de vous être envoyé.
      </p>
      <div data-apparition className="mt-10 flex flex-col items-stretch gap-3 border-t border-line pt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-pill">
            <WhatsAppIcon className="size-5" /> Continuer sur WhatsApp
          </a>
        )}
        <Link href="/" className="btn-ghost justify-center">Retour à l’accueil</Link>
      </div>
    </div>
  );
}
