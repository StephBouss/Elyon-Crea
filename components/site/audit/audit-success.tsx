"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { WhatsAppIcon } from "@/components/site/icons/brand-icons";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export function AuditSuccess({ nom, entreprise }: { nom: string; entreprise: string }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => { titre.current?.focus(); }, []);
  const whatsapp = buildWhatsAppLink(
    siteConfig.whatsappNumero,
    `Bonjour Elyon Créa, je viens de demander un audit gratuit pour ${entreprise}.`,
  );

  return (
    <div>
      <p className="text-label text-accent">Demande envoyée</p>
      <h2 ref={titre} tabIndex={-1} className="text-heading mt-4 break-words text-ink outline-none">Merci {nom} !</h2>
      <p className="text-body-lg mt-6 text-mist">
        Votre demande est bien reçue. Nous vous répondons {siteConfig.delaiReponse}.
        Un e-mail de confirmation vient de vous être envoyé.
      </p>
      <div className="mt-10 flex flex-col items-stretch gap-3 md:flex-row md:items-center md:gap-8">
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
