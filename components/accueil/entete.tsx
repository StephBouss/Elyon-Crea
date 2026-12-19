"use client";

import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/site/logo";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV_LINKS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan";

/**
 * En-tête commun du site (thème sombre). Sur l’accueil (`transparentEnHaut`), il reste
 * transparent au-dessus du Hero puis devient un verre aubergine flouté dès que l’on défile.
 * Ailleurs, il est toujours en verre.
 */
export function Entete({ transparentEnHaut = false }: { transparentEnHaut?: boolean }) {
  const [ouvert, ouvrir] = useState(false);
  const [enHaut, setEnHaut] = useState(transparentEnHaut);

  useEffect(() => {
    const bureau = matchMedia("(min-width: 1024px)");
    const fermerSurBureau = () => { if (bureau.matches) ouvrir(false); };
    bureau.addEventListener("change", fermerSurBureau);
    return () => bureau.removeEventListener("change", fermerSurBureau);
  }, []);

  useEffect(() => {
    if (!transparentEnHaut) return;
    const mettreAJour = () => setEnHaut(window.scrollY < 24);
    mettreAJour();
    window.addEventListener("scroll", mettreAJour, { passive: true });
    return () => window.removeEventListener("scroll", mettreAJour);
  }, [transparentEnHaut]);

  const transparent = transparentEnHaut && enHaut;

  return (
    <header className={cn(
      "theme-sombre fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-500",
      transparent ? "border-transparent bg-transparent" : "border-white/10 bg-deep/75 backdrop-blur-xl backdrop-saturate-150",
    )}>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 md:h-20 md:px-10">
        <Link href="/" aria-label="Elyon Créa — accueil" className={cn("flex min-h-11 min-w-0 shrink items-center rounded-sm", FOCUS)}>
          <Logo priority background="dark" className="h-auto w-28 md:h-auto md:w-40" />
        </Link>
        <nav aria-label="Navigation principale" className="hidden items-center gap-2 lg:flex">
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} prefetch={false} className={cn(
              "group relative flex min-h-11 items-center rounded-full px-4 font-display text-[0.9375rem] font-semibold text-on-dark-muted transition-colors hover:text-on-dark",
              FOCUS,
            )}>
              {label}
              {/* Point cyan de la charte qui apparaît sous le lien survolé. */}
              <span aria-hidden className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 scale-0 rounded-full bg-cyan transition-transform duration-300 group-hover:scale-100" />
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1 md:gap-3">
          <Link href="/audit-gratuit" prefetch={false} className="btn-pill px-4 md:px-6">Audit gratuit</Link>
          <Sheet open={ouvert} onOpenChange={ouvrir}>
            <SheetTrigger aria-label="Ouvrir le menu" className={cn("grid size-11 place-items-center rounded-md text-on-dark lg:hidden", FOCUS)}>
              <Menu aria-hidden strokeWidth={1.75} />
            </SheetTrigger>
            <SheetContent side="top" showCloseButton={false} aria-describedby={undefined}
              className="theme-sombre h-dvh w-full gap-0 overflow-y-auto border-0 data-[side=top]:h-dvh data-[side=top]:border-b-0 bg-deep-2 p-5 text-on-dark shadow-none md:p-10">
              <div className="flex items-center justify-between">
                <SheetTitle className="text-label inline-flex items-center gap-2.5 text-magenta-text-dark before:size-1.5 before:rounded-full before:bg-cyan before:content-['']">
                  Navigation
                </SheetTitle>
                <SheetClose aria-label="Fermer le menu" className={cn("grid size-11 place-items-center rounded-md text-on-dark", FOCUS)}>
                  <X aria-hidden strokeWidth={1.75} />
                </SheetClose>
              </div>
              <nav aria-label="Navigation mobile" className="my-auto grid py-8">
                {NAV_LINKS.map(({ href, label }, i) => (
                  <Link key={href} href={href} prefetch={false} onClick={() => ouvrir(false)}
                    className={cn(
                      "group flex min-h-11 items-center justify-between gap-4 border-b border-line-dark py-5 font-display text-[clamp(2rem,9vw,3.5rem)] leading-none font-bold tracking-[-0.03em] text-on-dark transition-colors hover:text-magenta-text-dark",
                      "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:fill-mode-backwards motion-safe:duration-500",
                      FOCUS,
                    )}
                    style={{ animationDelay: `${120 + i * 60}ms` }}>
                    {label}
                    <ArrowRight aria-hidden className="size-6 shrink-0 text-cyan transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
                  </Link>
                ))}
              </nav>
              <Link href="/audit-gratuit" prefetch={false} className="btn-pill w-full" onClick={() => ouvrir(false)}>Audit gratuit</Link>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
