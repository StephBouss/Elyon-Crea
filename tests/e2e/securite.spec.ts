import { expect, test, type Page } from "@playwright/test";
import { settle, trackErrors } from "./utils/layout";

/** Relève les violations de la politique de sécurité du contenu (CSP) signalées par le navigateur. */
async function suivreViolationsCsp(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __violationsCsp: string[] };
    w.__violationsCsp = [];
    document.addEventListener("securitypolicyviolation", (e) => {
      w.__violationsCsp.push(`${e.violatedDirective} ← ${e.blockedURI || "en ligne"}`);
    });
  });
  return () => page.evaluate(() => (window as unknown as { __violationsCsp: string[] }).__violationsCsp);
}

test.describe("En-têtes de sécurité", () => {
  test("la page d'accueil envoie les en-têtes de sécurité", async ({ page }) => {
    const reponse = await page.goto("/");
    const h = reponse!.headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["permissions-policy"]).toBe("camera=(), microphone=(), geolocation=(), browsing-topics=()");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["content-security-policy"]).toContain("object-src 'none'");
  });

  for (const chemin of ["/", "/audit-gratuit"]) {
    test(`aucune violation CSP ni erreur console sur ${chemin}`, async ({ page }) => {
      const { errors } = trackErrors(page);
      const violations = await suivreViolationsCsp(page);
      await page.goto(chemin);
      await settle(page);
      expect(await violations()).toEqual([]);
      expect(errors.filter((e) => /Content Security Policy|Refused to/i.test(e))).toEqual([]);
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }
});
