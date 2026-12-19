import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Logo } from "@/components/site/logo";

const DOSSIER = "public/images/logos";
const lire = (nom: string) => readFileSync(`${DOSSIER}/${nom}.svg`, "utf8");
/** Tracés (attributs d) dans l’ordre du fichier. */
const traces = (svg: string) => Array.from(svg.matchAll(/ d="([^"]+)"/g), (m) => m[1]);
/** Le fichier sans ses tracés, ses couleurs ni ses métadonnées de provenance (propres à chaque fichier). */
const squelette = (svg: string) =>
  svg.replace(/<metadata>[\s\S]*?<\/metadata>/, "").replace(/ d="[^"]+"/g, "").replace(/fill="#[0-9A-Fa-f]{6}"/g, 'fill=""');

describe("logos d’origine de la charte (décembre 2026)", () => {
  it.each(["elyon-crea-logo", "elyon-crea-logo-blanc"])("%s existe, sans police à charger", (nom) => {
    expect(existsSync(`${DOSSIER}/${nom}.svg`)).toBe(true);
    expect(lire(nom)).not.toMatch(/<text|font-family/);
    expect(lire(nom)).toContain('viewBox="-50 87 2236 589"');
  });

  it("la version blanche a exactement les mêmes tracés : seules les couleurs changent", () => {
    const couleur = lire("elyon-crea-logo");
    const blanc = lire("elyon-crea-logo-blanc");
    expect(traces(couleur).length).toBeGreaterThan(0);
    expect(traces(blanc)).toEqual(traces(couleur));
    expect(squelette(blanc)).toBe(squelette(couleur));
  });

  it("garde les couleurs de la charte : colibri magenta, plumes cyan, nom aubergine (blanc en version sombre)", () => {
    const couleur = lire("elyon-crea-logo");
    const blanc = lire("elyon-crea-logo-blanc");
    expect(couleur).toContain('fill="#A3007A"');
    expect(couleur).toContain('fill="#22131E"');
    expect(couleur).toContain('fill="#16B9D2"');
    expect(blanc).not.toContain('fill="#22131E"');
    expect(blanc).toContain('fill="#16B9D2"');
  });
});

it.each([
  ["light", "elyon-crea-logo"],
  ["dark", "elyon-crea-logo-blanc"],
] as const)("Logo sur fond %s affiche %s.svg", (background, fichier) => {
  const html = decodeURIComponent(renderToStaticMarkup(createElement(Logo, { background })));
  expect(html).toContain(`/images/logos/${fichier}.svg`);
  expect(html).not.toMatch(new RegExp(`/images/logos/${background === "light" ? "elyon-crea-logo-blanc" : "elyon-crea-logo"}\\.svg`));
  expect(html).toContain('alt="Elyon Créa"');
});
