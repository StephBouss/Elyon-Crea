import { expect, test } from "@playwright/test";
import { checkPage, trackErrors } from "./utils/layout";

test.describe("Page introuvable (404)", () => {
  test("répond 404 en français, sans débordement ni problème d'accessibilité", async ({ page }, testInfo) => {
    const { errors } = trackErrors(page);
    const reponse = await page.goto("/cette-page-n-existe-pas");
    expect(reponse?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page introuvable" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Retour à l'accueil" })).toHaveAttribute("href", "/");
    await expect(page.getByRole("link", { name: "Demander un audit gratuit" })).toHaveAttribute("href", "/audit-gratuit");
    await expect(page).toHaveTitle(/Page introuvable/);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    // Seule la réponse 404 du document lui-même est attendue.
    const attendue = (e: string) => /http 404: .*\/cette-page-n-existe-pas$/.test(e) || /status of 404/.test(e);
    await checkPage(page, testInfo, "page-introuvable", errors.filter((e) => !attendue(e)));
  });
});
