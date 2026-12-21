import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { GalerieRealisations } from "@/components/site/realisations/galerie";
import { Surtitre } from "@/components/accueil/titre-section";
import { metierDe, metiersPresents } from "@/lib/content/metiers";
import { lireRealisations } from "@/lib/content/realisations";
import { CHIFFRES } from "@/lib/content/static";
import { formatNombre } from "@/lib/format";
import { A_CONFIRMER, siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Réalisations",
  description: "Sites et projets livrés par Elyon Créa, agence de communication 360° à Libreville (Gabon).",
  alternates: { canonical: "/realisations" },
};

const CONTENEUR = "mx-auto w-full max-w-7xl px-5 md:px-10";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan";

/** Chiffres clés : les mêmes que sur l'accueil (provisoires, sauf les années d'expérience). */
function Chiffres() {
  return (
    <div className="border-b border-line">
      <div className={cn(CONTENEUR, "flex flex-col gap-8 py-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12")}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4 lg:gap-x-14">
          {CHIFFRES.map(({ label, valeur, prefixe, suffixe }) => (
            <div key={label} className="flex min-w-0 flex-col-reverse gap-1">
              <dt className="text-sm text-ink-muted">{label}</dt>
              <dd className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-bold whitespace-nowrap text-magenta-text-dark">
                {valeur === null ? A_CONFIRMER : `${prefixe}${formatNombre(valeur)}${suffixe.replace(" ", "\u00A0")}`}
              </dd>
            </div>
          ))}
        </dl>
        <Link href="/audit-gratuit" className={cn("inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full font-semibold text-magenta-text-dark hover:text-ink lg:self-center", FOCUS)}>
          Discuter de votre projet <ArrowRight aria-hidden className="size-4" strokeWidth={2.25} />
        </Link>
      </div>
    </div>
  );
}

export default async function RealisationsPage() {
  const { projets, indisponible } = await lireRealisations();
  const avecMetier = projets.map((p) => ({ ...p, metier: metierDe(p.categorie) }));
  const metiers = metiersPresents(projets.map((p) => p.categorie));

  return (
    <main id="contenu">
      <header className="relative isolate overflow-hidden border-b border-line pt-32 pb-14 md:pt-40 md:pb-20">
        <div aria-hidden data-allow-overflow className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <span className="absolute -top-32 right-[-10%] size-[28rem] rounded-full bg-magenta/25 blur-3xl" />
          <span className="absolute -bottom-40 left-[-15%] size-[22rem] rounded-full bg-cyan/10 blur-3xl" />
        </div>
        <div className={CONTENEUR}>
          <nav aria-label="Fil d'Ariane">
            <ol className="flex items-center gap-2 text-sm text-ink-muted">
              <li><Link href="/" className="rounded-sm hover:text-ink focus-visible:outline-2 focus-visible:outline-cyan">Accueil</Link></li>
              <li aria-hidden><ChevronRight size={14} /></li>
              <li aria-current="page" className="text-magenta-text-dark">Réalisations</li>
            </ol>
          </nav>
          <Surtitre className="mt-8">Notre portfolio</Surtitre>
          <h1 className="text-display mt-5 max-w-3xl text-balance text-ink">Des projets qui font la différence</h1>
          <p className="text-body-lg mt-5 max-w-2xl text-pretty text-ink-muted">
            Une sélection de projets livrés par {siteConfig.nom} à des entreprises et associations gabonaises.
            Cliquez sur un projet pour le visiter.
          </p>
        </div>
      </header>

      <Chiffres />

      <section aria-label="Projets" className={cn(CONTENEUR, "py-16 md:py-24")}>
        {avecMetier.length ? (
          <GalerieRealisations projets={avecMetier} metiers={metiers} />
        ) : (
          <div className="mx-auto max-w-xl rounded-3xl border border-line bg-raised/70 px-6 py-12 text-center">
            <p className="font-display text-xl font-semibold text-ink">
              {indisponible ? "Nos projets ne peuvent pas s’afficher pour le moment." : "Aucun projet publié pour le moment."}
            </p>
            <p className="mt-3 text-ink-muted">Écrivez-nous pour recevoir une sélection de nos réalisations.</p>
            <a href={`mailto:${siteConfig.email}?subject=Demande%20de%20portfolio`} className="btn-ghost mt-8 max-sm:w-full">Recevoir notre portfolio</a>
          </div>
        )}
      </section>

      <section aria-labelledby="realisations-cta" className="border-t border-line">
        <div className={cn(CONTENEUR, "flex flex-col items-start gap-6 py-16 md:flex-row md:items-center md:justify-between md:py-20")}>
          <div className="max-w-2xl">
            <h2 id="realisations-cta" className="font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-tight font-semibold text-balance text-ink">
              Votre projet pourrait être le prochain.
            </h2>
            <p className="mt-3 text-ink-muted">Recevez un audit gratuit de votre communication, sous 24h ouvrables.</p>
          </div>
          <Link href="/audit-gratuit" className="btn-pill shrink-0 max-md:w-full">Demander mon audit gratuit</Link>
        </div>
      </section>
    </main>
  );
}
