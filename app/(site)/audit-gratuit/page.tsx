import type { Metadata } from "next";
import { Fragment, type CSSProperties } from "react";
import { Clock, Lock, Star } from "lucide-react";
import { AuditDecor } from "@/components/site/audit/audit-decor";
import { AuditForm } from "@/components/site/audit/audit-form";

export const metadata: Metadata = {
  title: "Audit gratuit",
  description: "Demandez votre audit de communication gratuit : réponse sous 24h ouvrables.",
};

const GARANTIES = [
  { Icone: Lock, titre: "Données sécurisées", texte: "Aucun spam, juste nos conseils." },
  { Icone: Clock, titre: "Réponse rapide", texte: "Sous 24h ouvrables." },
  { Icone: Star, titre: "Audit gratuit", texte: "Aucune obligation d’achat." },
];

/** Titre révélé mot par mot (animation CSS `hero-mot`, coupée si mouvement réduit). Le mot clé passe en magenta. */
const MOTS_TITRE = ["Prêt", "à", "décupler", "votre", "impact"];
const MOT_CLE = "impact";
/** Espace insécable avant « ? » : collé au dernier mot, il ne part jamais seul à la ligne. */
const FIN_TITRE = "\u00a0?";

/** Délai d'apparition en cascade (animation CSS `hero-fondu`). */
const delai = (s: number) => ({ "--delai": `${s}s` }) as CSSProperties;

function Garantie({ Icone, titre, texte }: (typeof GARANTIES)[number]) {
  return (
    <>
      <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full border border-magenta-dark/40 bg-magenta/20 text-magenta-text-dark">
        <Icone size={20} strokeWidth={1.75} />
      </span>
      <div className="min-w-0">
        <p className="text-subheading text-ink">{titre}</p>
        <p className="mt-1 text-base text-ink-muted">{texte}</p>
      </div>
    </>
  );
}

export default function AuditGratuitPage() {
  return (
    <main id="contenu">
      <section aria-labelledby="audit-titre" className="relative isolate pt-28 pb-16 md:pt-36 md:pb-24 lg:pb-32">
        <AuditDecor />
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 md:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 xl:gap-20">
          <div className="min-w-0 lg:sticky lg:top-32 lg:self-start">
            <p className="text-label hero-fondu flex items-center gap-2.5 text-magenta-text-dark">
              <span aria-hidden className="size-2 shrink-0 rounded-full bg-cyan shadow-[0_0_12px_var(--color-cyan)]" />
              Audit gratuit
            </p>
            <h1 id="audit-titre" className="text-display mt-5 text-ink">
              {MOTS_TITRE.map((mot, i) => (
                <Fragment key={mot}>
                  <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                    <span className="hero-mot inline-block" style={delai(0.1 + i * 0.07)}>
                      {mot === MOT_CLE ? <span className="text-magenta-text-dark">{mot}</span> : mot}
                      {i === MOTS_TITRE.length - 1 ? FIN_TITRE : null}
                    </span>
                  </span>
                  {i < MOTS_TITRE.length - 1 ? " " : null}
                </Fragment>
              ))}
            </h1>
            <p className="text-body-lg hero-fondu mt-6 max-w-[30rem] text-ink-muted" style={delai(0.5)}>
              Répondez à quelques questions, et nous analyserons votre stratégie de communication en détail.
            </p>
            <ul className="mt-10 hidden space-y-6 border-t border-line pt-10 lg:block">
              {GARANTIES.map((g, i) => (
                <li key={g.titre} className="hero-fondu flex items-start gap-4" style={delai(0.65 + i * 0.1)}>
                  <Garantie {...g} />
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-fondu min-w-0" style={delai(0.35)}>
            <div className="relative rounded-xl border border-line bg-raised/70 p-5 backdrop-blur-xl sm:p-8 md:p-10">
              {/* Liseré de lumière magenta → cyan sur le bord haut de la carte. */}
              <span aria-hidden className="pointer-events-none absolute inset-x-10 -top-px h-px bg-[linear-gradient(90deg,transparent,var(--color-magenta-dark),var(--color-cyan),transparent)]" />
              <AuditForm />
            </div>
            <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-4 lg:hidden">
              {GARANTIES.map((g) => (
                <li key={g.titre} className="flex min-w-0 items-start gap-4 sm:flex-col sm:gap-3">
                  <Garantie {...g} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
