import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Formules } from "@/components/accueil/offres";
import { Portfolio } from "@/components/accueil/portfolio";
import { Faq } from "@/components/accueil/sections";
import { lireAccueil } from "@/lib/content/accueil";
import { getFaq, getFormules, getPlaces, getRealisations } from "@/lib/content/queries";
import type { Formule } from "@/lib/content/types";

vi.mock("server-only", () => ({}));
// Les images importées ne sont pas résolues par Vitest : les accents décoratifs sont neutralisés.
vi.mock("@/components/accueil/accents", () => ({ AccentPlume: () => null, SphereChrome: () => null }));
vi.mock("next/cache", () => ({ unstable_cache: (lire: unknown) => lire }));
vi.mock("@/lib/content/queries", () => ({
  getFaq: vi.fn(), getFormules: vi.fn(), getPlaces: vi.fn(), getRealisations: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(getFaq).mockResolvedValue([]);
  vi.mocked(getFormules).mockResolvedValue([]);
  vi.mocked(getPlaces).mockResolvedValue(null);
  vi.mocked(getRealisations).mockResolvedValue([]);
});
afterEach(() => vi.restoreAllMocks());

it("respecte les offres dépubliées et les places non renseignées", async () => {
  expect(await lireAccueil()).toMatchObject({ formules: [], places: null, projets: [], tarifIndicatif: false });
});

it("affiche les cartes, les projets et les questions publiés lorsque la base répond", async () => {
  const offres: Formule[] = ["a", "b", "c"].map((id, i) => ({
    id, slug: id, nom: "Formule " + id, prix: i === 2 ? null : 100000 * (i + 1),
    prixMention: i === 2 ? "Sur devis" : null, prixNote: null, prixBarre: null,
    accroche: "", description: "", avantages: [], miseEnAvant: i === 1, cta: "Demander un audit",
  }));
  vi.mocked(getFormules).mockResolvedValue(offres);
  vi.mocked(getPlaces).mockResolvedValue({ total: 5, restantes: 0 });
  vi.mocked(getRealisations).mockResolvedValue([{
    id: "r", titre: "Projet publié", client: "Client test", resultat: "Identité déployée",
    description: "", categorie: "Print", imageUrl: "/photo-test.webp", lien: "https://exemple.ga",
  }]);
  vi.mocked(getFaq).mockResolvedValue([{ id: "q", question: "Question publiée", reponse: "Réponse publiée" }]);
  const accueil = await lireAccueil();
  const tarifs = renderToStaticMarkup(createElement(Formules, accueil));
  for (const { nom } of offres) expect(tarifs).toContain(nom);
  expect(tarifs).toContain("Sur devis");
  expect(tarifs).not.toContain("Tarif de référence");
  expect(accueil.places?.restantes).toBe(0);
  const galerie = renderToStaticMarkup(createElement(Portfolio, { projets: accueil.projets }));
  expect(galerie).toContain("Projet publié");
  expect(galerie).toContain("Identité déployée");
  expect(galerie).not.toContain("Illustration");
  // Le site livré se consulte dans un nouvel onglet.
  expect(galerie).toMatch(/<a [^>]*href="https:\/\/exemple\.ga"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/);
  expect(renderToStaticMarkup(createElement(Faq, { questions: accueil.faq }))).toContain("Réponse publiée");
});

it("utilise le tarif de référence en cas de panne des offres et conserve la FAQ publiée", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.mocked(getFormules).mockRejectedValue(new Error("hors ligne"));
  vi.mocked(getPlaces).mockRejectedValue(new Error("hors ligne"));
  const question = { id: "q", question: "Où ?", reponse: "À Libreville." };
  vi.mocked(getFaq).mockResolvedValue([question]);
  const accueil = await lireAccueil();
  expect(accueil.formules.map((f) => [f.slug, f.prix])).toEqual([["envol-360", 500000]]);
  expect(accueil).toMatchObject({ tarifIndicatif: true, places: null, faq: [question] });
});
