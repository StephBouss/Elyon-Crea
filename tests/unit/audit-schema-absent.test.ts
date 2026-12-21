import { afterEach, describe, expect, it, vi } from "vitest";
import { colonneAbsente, insererAvecRepliFormule, tableAbsente } from "@/lib/audit/schema-absent";

afterEach(() => vi.restoreAllMocks());

describe("tableAbsente / colonneAbsente", () => {
  it("reconnaît les codes Postgres et PostgREST", () => {
    expect(tableAbsente({ code: "42P01" })).toBe(true);
    expect(tableAbsente({ code: "PGRST205" })).toBe(true);
    expect(tableAbsente({ code: "23505" })).toBe(false);
    expect(tableAbsente(null)).toBe(false);
    expect(colonneAbsente({ code: "42703" })).toBe(true);
    expect(colonneAbsente({ code: "PGRST204" })).toBe(true);
    expect(colonneAbsente({ code: "42P01" })).toBe(false);
  });
});

describe("insererAvecRepliFormule", () => {
  it("réessaie une fois sans « formule » si la colonne n'existe pas", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const inserer = vi.fn()
      .mockResolvedValueOnce({ error: { code: "42703" } })
      .mockResolvedValueOnce({ error: null });
    const r = await insererAvecRepliFormule({ nom: "A", formule: "envol-360" }, inserer);
    expect(r.error).toBeNull();
    expect(inserer).toHaveBeenCalledTimes(2);
    expect(inserer.mock.calls[0][0]).toEqual({ nom: "A", formule: "envol-360" });
    expect(inserer.mock.calls[1][0]).toEqual({ nom: "A" });
  });

  it("gère aussi PGRST204", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const inserer = vi.fn().mockResolvedValueOnce({ error: { code: "PGRST204" } }).mockResolvedValueOnce({ error: null });
    expect((await insererAvecRepliFormule({ formule: "x" }, inserer)).error).toBeNull();
    expect(inserer).toHaveBeenCalledTimes(2);
  });

  it("ne réessaie pas pour une autre erreur", async () => {
    const inserer = vi.fn().mockResolvedValue({ error: { code: "23505" } });
    const r = await insererAvecRepliFormule({ nom: "A", formule: "x" }, inserer);
    expect(r.error?.code).toBe("23505");
    expect(inserer).toHaveBeenCalledTimes(1);
  });

  it("ne réessaie pas sans formule", async () => {
    const inserer = vi.fn().mockResolvedValue({ error: { code: "42703" } });
    await insererAvecRepliFormule({ nom: "A" }, inserer);
    expect(inserer).toHaveBeenCalledTimes(1);
  });
});

describe("repli de la table envois_audit", () => {
  it("compte 0 URL (envoi non limité) si la table n'existe pas, avec un avertissement", async () => {
    const { totalUrlsOuRepli } = await import("@/lib/audit/schema-absent");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(totalUrlsOuRepli({ data: null, error: { code: "PGRST205", message: "x" } })).toBe(0);
    expect(totalUrlsOuRepli({ data: null, error: { code: "42P01", message: "x" } })).toBe(0);
    expect(warn).toHaveBeenCalled();
  });
  it("additionne les URL normalement", async () => {
    const { totalUrlsOuRepli } = await import("@/lib/audit/schema-absent");
    expect(totalUrlsOuRepli({ data: [{ nb_urls: 2 }, { nb_urls: 3 }], error: null })).toBe(5);
  });
  it("garde l'erreur pour toute autre cause", async () => {
    const { totalUrlsOuRepli, verifierEnregistrementEnvoi } = await import("@/lib/audit/schema-absent");
    expect(() => totalUrlsOuRepli({ data: null, error: { code: "XX000", message: "panne" } })).toThrow("panne");
    expect(() => verifierEnregistrementEnvoi({ code: "XX000", message: "panne" })).toThrow("panne");
  });
  it("ignore l'enregistrement si la table n'existe pas", async () => {
    const { verifierEnregistrementEnvoi } = await import("@/lib/audit/schema-absent");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => verifierEnregistrementEnvoi({ code: "42P01", message: "x" })).not.toThrow();
    expect(() => verifierEnregistrementEnvoi(null)).not.toThrow();
  });
});
