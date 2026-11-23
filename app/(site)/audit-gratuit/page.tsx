import type { Metadata } from "next";
import { Clock, Lock, Star } from "lucide-react";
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

export default function AuditGratuitPage() {
  return (
    <main id="contenu">
      <section aria-labelledby="audit-titre" className="pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-16 px-5 md:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div className="min-w-0 lg:sticky lg:top-32 lg:self-start">
            <p className="text-label text-accent">Audit gratuit</p>
            <h1 id="audit-titre" className="text-heading-lg mt-4 text-ink md:mt-6">Prêt à décupler votre impact ?</h1>
            <p className="text-body-lg mt-6 max-w-[30rem] text-mist">
              Répondez à quelques questions, et nous analyserons votre stratégie de communication en détail.
            </p>
            <ul className="mt-12 hidden space-y-8 lg:block">
              {GARANTIES.map(({ Icone, titre, texte }) => (
                <li key={titre} className="flex items-start gap-4">
                  <Icone aria-hidden size={22} className="mt-1 shrink-0 text-accent" />
                  <div>
                    <p className="text-subheading text-ink">{titre}</p>
                    <p className="text-body-lg mt-1 text-ash">{texte}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <AuditForm />
            <ul className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3 lg:hidden">
              {GARANTIES.map(({ Icone, titre, texte }) => (
                <li key={titre} className="min-w-0">
                  <Icone aria-hidden size={22} className="text-accent" />
                  <p className="text-subheading mt-3 text-ink">{titre}</p>
                  <p className="text-body-lg mt-1 text-ash">{texte}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
