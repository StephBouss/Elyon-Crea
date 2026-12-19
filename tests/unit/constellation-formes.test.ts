import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { FormesJson } from "@/lib/constellation/engine";

const donnees = JSON.parse(readFileSync("public/constellation/formes.json", "utf8")) as FormesJson;

/** Teintes de la charte, thème sombre (aucun violet ni bleu de l’ancien logo). */
const CHARTE_SOMBRE = ["#D33AA6", "#16B9D2", "#F6E3F0", "#E86BC4", "#FFFFFF"];
const MAGENTAS = ["#D33AA6", "#E86BC4"];

/**
 * On ramène chaque particule dans le repère de public/images/logos/elyon-crea-logo.svg,
 * où le colibri s’étend de x 40,5 à 652,5 (612 de large) et de y 177 à 586.
 */
const colibri = Array.from({ length: donnees.formes.colibri.length / 3 }, (_, i) => {
  const [x, y, c] = donnees.formes.colibri.slice(i * 3, i * 3 + 3);
  return { x: 346.5 + x * 306, y: 381.5 + y * 306, c: donnees.palette[c] };
});
const dans = (x1: number, y1: number, x2: number, y2: number) =>
  colibri.filter((q) => q.x >= x1 && q.x <= x2 && q.y >= y1 && q.y <= y2);

describe("colibri de la constellation = colibri du nouveau logo", () => {
  it("a les proportions de l’emblème", () => {
    const etendue = (v: number[]) => Math.max(...v) - Math.min(...v);
    const ratio = etendue(colibri.map((q) => q.x)) / etendue(colibri.map((q) => q.y));
    expect(ratio).toBeGreaterThan(1.4);
    expect(ratio).toBeLessThan(1.6);
  });

  it("a le bec à droite, et rien en dessous", () => {
    expect(dans(590, 300, 660, 325).length).toBeGreaterThan(5);
    expect(dans(590, 340, 660, 590).length).toBe(0);
  });

  it("a ses plumes cyan détachées en haut à gauche", () => {
    const plume = dans(40, 175, 100, 215);
    expect(plume.length).toBeGreaterThan(10);
    expect(plume.every((q) => q.c === "#16B9D2")).toBe(true);
  });

  it("a un corps magenta et un œil vide", () => {
    const corps = dans(450, 330, 520, 420);
    expect(corps.length).toBeGreaterThan(30);
    expect(corps.every((q) => MAGENTAS.includes(q.c))).toBe(true);
    expect(dans(474, 301, 483, 310).length).toBe(0);
  });

  it("n’emploie que les teintes de la charte sur fond aubergine", () => {
    expect(donnees.palette).toEqual(CHARTE_SOMBRE);
    for (const nom of ["colibri", "cerveau", "ampoule"] as const) {
      expect(Math.max(...donnees.formes[nom].filter((_, i) => i % 3 === 2))).toBeLessThan(CHARTE_SOMBRE.length);
    }
  });

  it("colore le cerveau et l’ampoule du magenta (gauche) vers le cyan (droite)", () => {
    for (const nom of ["cerveau", "ampoule"] as const) {
      const points = donnees.formes[nom];
      const part = (cote: (x: number) => boolean, teinte: string) => {
        let total = 0, n = 0;
        for (let i = 0; i < points.length; i += 3) {
          if (!cote(points[i])) continue;
          total++;
          if (donnees.palette[points[i + 2]] === teinte) n++;
        }
        return n / total;
      };
      expect(part((x) => x < -0.4, "#D33AA6")).toBeGreaterThan(part((x) => x > 0.4, "#D33AA6"));
      expect(part((x) => x > 0.4, "#16B9D2")).toBeGreaterThan(part((x) => x < -0.4, "#16B9D2"));
    }
  });
});
