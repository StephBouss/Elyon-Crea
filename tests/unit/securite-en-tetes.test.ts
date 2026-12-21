import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, enTetesSecurite } from "@/lib/securite/en-tetes";

const directives = (csp: string) =>
  Object.fromEntries(csp.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
    const [nom, ...valeurs] = d.split(/\s+/);
    return [nom, valeurs];
  }));

describe("en-têtes de sécurité", () => {
  it("fournit les en-têtes attendus, sans HSTS (déjà ajouté par Vercel)", () => {
    const enTetes = Object.fromEntries(enTetesSecurite({ production: true }).map((h) => [h.key, h.value]));
    expect(enTetes["X-Content-Type-Options"]).toBe("nosniff");
    expect(enTetes["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(enTetes["X-Frame-Options"]).toBe("DENY");
    expect(enTetes["Permissions-Policy"]).toBe("camera=(), microphone=(), geolocation=(), browsing-topics=()");
    expect(enTetes["Content-Security-Policy"]).toBeTruthy();
    expect(enTetes["Strict-Transport-Security"]).toBeUndefined();
  });

  it("CSP de production : Supabase autorisé, aucun eval, pas d'intégration dans un cadre", () => {
    const d = directives(contentSecurityPolicy({ production: true }));
    expect(d["default-src"]).toEqual(["'self'"]);
    expect(d["script-src"]).not.toContain("'unsafe-eval'");
    expect(d["connect-src"]).toEqual(expect.arrayContaining(["'self'", "https://*.supabase.co", "wss://*.supabase.co"]));
    expect(d["img-src"]).toEqual(expect.arrayContaining(["'self'", "data:", "blob:", "https://*.supabase.co"]));
    expect(d["font-src"]).toEqual(["'self'"]);
    expect(d["frame-ancestors"]).toEqual(["'none'"]);
    expect(d["base-uri"]).toEqual(["'self'"]);
    expect(d["form-action"]).toEqual(["'self'"]);
    expect(d["object-src"]).toEqual(["'none'"]);
  });

  it("autorise eval seulement en développement", () => {
    expect(directives(contentSecurityPolicy({ production: false }))["script-src"]).toContain("'unsafe-eval'");
  });
});
