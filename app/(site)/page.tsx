import { Hero } from "@/components/site/sections/hero";
import { ProblemSolution } from "@/components/site/sections/problem-solution";
import { Stats } from "@/components/site/sections/stats";
import { HERO_MESSAGES } from "@/lib/content/hero";

export default function AccueilPage() {
  return (
    <main id="contenu">
      <Hero messages={HERO_MESSAGES} />
      <Stats />
      <ProblemSolution />
    </main>
  );
}
