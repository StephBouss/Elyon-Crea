import { describe, expect, it, vi } from "vitest";
import {
  autorisationCronValide, DELAI_ORPHELIN_MS, purgerOrphelins, selectionnerOrphelins, type PurgeDeps,
} from "@/lib/audit/orphelins";

const maintenant = new Date("2026-12-21T03:00:00Z");
const ilYa = (heures: number) => new Date(maintenant.getTime() - heures * 3_600_000);

describe("selectionnerOrphelins", () => {
  it("le délai de grâce est de 24 h", () => {
    expect(DELAI_ORPHELIN_MS).toBe(24 * 3_600_000);
  });

  it("garde les fichiers rattachés à une demande, même anciens", () => {
    const fichiers = [{ chemin: "a/1-logo.png", creeLe: ilYa(100) }];
    expect(selectionnerOrphelins(fichiers, ["a/1-logo.png"], maintenant)).toEqual([]);
  });

  it("supprime les fichiers non rattachés de plus de 24 h", () => {
    const fichiers = [
      { chemin: "a/1-logo.png", creeLe: ilYa(25) },
      { chemin: "a/2-plan.pdf", creeLe: ilYa(24) },
    ];
    expect(selectionnerOrphelins(fichiers, [], maintenant)).toEqual(["a/1-logo.png", "a/2-plan.pdf"]);
  });

  it("laisse 24 h aux envois récents (formulaire peut-être encore en cours)", () => {
    const fichiers = [{ chemin: "b/1-logo.png", creeLe: ilYa(23.9) }];
    expect(selectionnerOrphelins(fichiers, [], maintenant)).toEqual([]);
  });

  it("ne supprime jamais un fichier dont la date est inconnue", () => {
    expect(selectionnerOrphelins([{ chemin: "c/1-x.png", creeLe: null }], [], maintenant)).toEqual([]);
  });

  it("ne garde que les fichiers exactement rattachés", () => {
    const fichiers = [
      { chemin: "d/1-logo.png", creeLe: ilYa(30) },
      { chemin: "d/2-autre.png", creeLe: ilYa(30) },
    ];
    expect(selectionnerOrphelins(fichiers, new Set(["d/1-logo.png"]), maintenant)).toEqual(["d/2-autre.png"]);
  });
});

function deps(over: Partial<PurgeDeps> = {}): PurgeDeps {
  return {
    maintenant: () => maintenant,
    listerFichiers: vi.fn().mockResolvedValue([
      { chemin: "a/1-logo.png", creeLe: ilYa(30) },
      { chemin: "b/1-plan.pdf", creeLe: ilYa(30) },
      { chemin: "c/1-recent.png", creeLe: ilYa(1) },
    ]),
    cheminsRattaches: vi.fn().mockResolvedValue(["a/1-logo.png"]),
    supprimer: vi.fn().mockResolvedValue(undefined),
    oublierEnvoisAnciens: vi.fn().mockResolvedValue(undefined),
    ...over,
  };
}

describe("purgerOrphelins", () => {
  it("supprime seulement les orphelins et oublie les envois de plus de 24 h", async () => {
    const d = deps();
    expect(await purgerOrphelins(d)).toEqual({ supprimes: 1 });
    expect(d.supprimer).toHaveBeenCalledWith(["b/1-plan.pdf"]);
    expect(d.oublierEnvoisAnciens).toHaveBeenCalledWith(ilYa(24));
  });

  it("supprime par lots de 100 au plus", async () => {
    const fichiers = Array.from({ length: 250 }, (_, i) => ({ chemin: `x/${i}.png`, creeLe: ilYa(48) }));
    const d = deps({ listerFichiers: vi.fn().mockResolvedValue(fichiers), cheminsRattaches: vi.fn().mockResolvedValue([]) });
    expect(await purgerOrphelins(d)).toEqual({ supprimes: 250 });
    expect(vi.mocked(d.supprimer).mock.calls.map(([lot]) => lot.length)).toEqual([100, 100, 50]);
  });

  it("n'appelle pas la suppression quand il n'y a rien à purger", async () => {
    const d = deps({ cheminsRattaches: vi.fn().mockResolvedValue(["a/1-logo.png", "b/1-plan.pdf"]) });
    expect(await purgerOrphelins(d)).toEqual({ supprimes: 0 });
    expect(d.supprimer).not.toHaveBeenCalled();
  });
});

describe("autorisationCronValide", () => {
  it("accepte seulement « Bearer <secret> » exact", () => {
    expect(autorisationCronValide("Bearer s3cr3t-tres-long", "s3cr3t-tres-long")).toBe(true);
    expect(autorisationCronValide("Bearer mauvais", "s3cr3t-tres-long")).toBe(false);
    expect(autorisationCronValide("s3cr3t-tres-long", "s3cr3t-tres-long")).toBe(false);
    expect(autorisationCronValide(null, "s3cr3t-tres-long")).toBe(false);
  });
  it("refuse tout si le secret n'est pas configuré", () => {
    expect(autorisationCronValide("Bearer ", "")).toBe(false);
    expect(autorisationCronValide("Bearer undefined", undefined)).toBe(false);
  });
});
