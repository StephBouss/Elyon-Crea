import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, LinkedinIcon, WhatsAppIcon } from "@/components/site/icons/brand-icons";
import { Logo } from "@/components/site/logo";
import { NAV_LINKS } from "@/lib/navigation";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { CONTENEUR } from "./titre-section";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan";
const LIEN = cn("inline-flex min-h-11 items-center gap-3 rounded-sm text-on-dark-muted transition-colors hover:text-on-dark", FOCUS);
const TITRE = "text-label mb-4 text-on-dark";

/** Pied de page commun : fond aubergine et logo blanc (charte § 7). */
export function PiedDePage({ whatsapp }: { whatsapp: string | null }) {
  const tel = siteConfig.telephoneAffiche.replace(/[^+\d]/g, "");
  const reseaux = [
    { nom: "Facebook", href: siteConfig.reseaux.facebook, Icone: FacebookIcon },
    { nom: "LinkedIn", href: siteConfig.reseaux.linkedin, Icone: LinkedinIcon },
  ].filter(({ href }) => href);

  return (
    <footer id="contact" className="theme-sombre border-t border-line-dark bg-deep-2 text-base text-on-dark-muted">
      <div className={cn(CONTENEUR, "pt-16 md:pt-20")}>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1.2fr_1fr] lg:gap-8">
          <div className="min-w-0">
            <Logo background="dark" className="h-auto w-44 md:h-auto md:w-48" />
            <p className="mt-5 max-w-xs text-pretty">Communication visuelle &amp; digitale</p>
            {reseaux.length > 0 && (
              <ul className="mt-4 flex gap-2" aria-label="Réseaux sociaux">
                {reseaux.map(({ nom, href, Icone }) => (
                  <li key={nom}>
                    <a href={href!} aria-label={nom} target="_blank" rel="noopener noreferrer"
                      className={cn("grid size-11 place-items-center rounded-full border border-line-dark text-on-dark hover:border-on-dark-muted", FOCUS)}>
                      <Icone className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <nav aria-labelledby="navigation-pied" className="min-w-0">
            <h2 id="navigation-pied" className={TITRE}>Navigation</h2>
            <ul>{[...NAV_LINKS, { label: "Audit gratuit", href: "/audit-gratuit" }].map(({ label, href }) => (
              <li key={href}><Link href={href} prefetch={false} className={LIEN}>{label}</Link></li>
            ))}</ul>
          </nav>
          <div className="min-w-0">
            <h2 className={TITRE}>Contact</h2>
            <ul>
              <li className="flex min-h-11 items-center gap-3"><MapPin aria-hidden className="size-4 shrink-0 text-cyan" strokeWidth={1.75} />{siteConfig.ville}</li>
              <li className="flex min-h-11 items-center gap-3"><Phone aria-hidden className="size-4 shrink-0 text-cyan" strokeWidth={1.75} />
                {tel ? <a href={"tel:" + tel} className={LIEN}>{siteConfig.telephoneAffiche}</a> : siteConfig.telephoneAffiche}
              </li>
              <li className="flex min-h-11 min-w-0 items-center gap-3"><Mail aria-hidden className="size-4 shrink-0 text-cyan" strokeWidth={1.75} />
                <a href={"mailto:" + siteConfig.email} className={cn(LIEN, "min-w-0 break-all")}>{siteConfig.email}</a>
              </li>
            </ul>
          </div>
          <div className="min-w-0">
            <h2 className={TITRE}>WhatsApp</h2>
            {whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer"
                className={cn("inline-flex min-h-12 items-center gap-2.5 rounded-md bg-whatsapp px-5 py-3 font-display text-[0.9375rem] font-semibold text-deep transition-transform hover:-translate-y-0.5", FOCUS)}>
                <WhatsAppIcon className="size-5" />Écrire sur WhatsApp
              </a>
            ) : <a href={"mailto:" + siteConfig.email} className={LIEN}>Écrire par e-mail</a>}
            <p className="mt-3 text-sm">Réponse {siteConfig.delaiReponse}</p>
          </div>
        </div>
        <div className={cn(
          "mt-14 flex flex-col gap-3 border-t border-line-dark pt-6 text-sm md:flex-row md:items-center md:justify-between",
          whatsapp ? "pb-28 md:pe-24 md:pb-10" : "pb-10",
        )}>
          <p>© {new Date().getFullYear()} {siteConfig.nom} · {siteConfig.ville}. Tous droits réservés.</p>
          <a href={`mailto:${siteConfig.email}?subject=Mentions%20l%C3%A9gales`} className={cn(LIEN, "underline-offset-4 hover:underline")}>
            Demander les mentions légales
          </a>
        </div>
      </div>
    </footer>
  );
}
