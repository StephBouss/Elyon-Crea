import { Hero } from "@/components/site/sections/hero";
import { HERO_MESSAGES } from "@/lib/content/hero";
import { AnimationsAccueil } from "@/components/accueil/animations";
import { BandeauMetiers, Chiffres, ProblemeSolution, Garantie, AppelAudit, Faq } from "@/components/accueil/sections";
import { ContenuOffre, Formules } from "@/components/accueil/offres";
import { Expertise } from "@/components/accueil/expertise";
import { BandeauPlumes } from "@/components/accueil/bandeau-plumes";
import { Portfolio } from "@/components/accueil/portfolio";
import { lireAccueil } from "@/lib/content/accueil";
import { ficheAgence } from "@/lib/donnees-structurees";

export const revalidate = 60;

export default async function AccueilPage() {
  const { formules, places, projets, faq, tarifIndicatif } = await lireAccueil();
  return (
    <main id="contenu">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ficheAgence()).replace(/</g, "\\u003c") }} />
      <Hero messages={HERO_MESSAGES} />
      <Chiffres />
      <ProblemeSolution />
      <BandeauMetiers />
      <ContenuOffre formule={formules.find((f) => f.slug === "envol-360")} places={places} tarifIndicatif={tarifIndicatif} />
      <Expertise />
      <BandeauPlumes />
      <Formules formules={formules} tarifIndicatif={tarifIndicatif} />
      <Portfolio projets={projets} />
      <Garantie />
      <Faq questions={faq} />
      <AppelAudit />
      <AnimationsAccueil />
    </main>
  );
}
