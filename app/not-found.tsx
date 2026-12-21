import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false },
};

/** Page 404 : sobre, aux couleurs du thème sombre, avec deux sorties claires. */
export default function NotFound() {
  return (
    <main id="contenu" className="relative isolate flex min-h-dvh flex-col items-center justify-center px-4 py-16 text-center md:px-8">
      <Link href="/" aria-label="Elyon Créa, accueil" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
        <Logo background="dark" priority className="h-10 md:h-12" />
      </Link>
      <p className="text-label mt-14 flex items-center gap-2.5 text-magenta-text-dark">
        <span aria-hidden className="size-2 shrink-0 rounded-full bg-cyan" />
        Erreur 404
      </p>
      <h1 className="text-display mt-5 text-ink">Page introuvable</h1>
      <p className="text-body-lg mt-5 max-w-[32rem] text-ink-muted">
        Cette page n’existe pas ou a été déplacée. Revenez à l’accueil pour découvrir nos offres.
      </p>
      <div className="mt-10 flex w-full max-w-md flex-col items-stretch gap-4 sm:w-auto sm:max-w-none sm:flex-row sm:items-center">
        <Link href="/" className="btn-pill">
          Retour à l&apos;accueil
          <ArrowRight aria-hidden className="size-4" strokeWidth={2} />
        </Link>
        <Link href="/audit-gratuit" className="btn-ghost">
          Demander un audit gratuit
        </Link>
      </div>
    </main>
  );
}
