import { expect, test } from "@playwright/test";
import { checkPage, trackErrors } from "./utils/layout";

test.describe("Mentions légales", () => {
  test("s'affiche sans erreur ni débordement", async ({ page }, testInfo) => {
    const { errors } = trackErrors(page);
    await page.goto("/mentions-legales");
    await expect(page.getByRole("heading", { level: 1, name: "Mentions légales" })).toBeVisible();
    const main = page.getByRole("main");
    for (const titre of ["Éditeur du site", "Directeur de la publication", "Hébergement", "Propriété intellectuelle",
      "Protection des données personnelles", "Cookies", "Loi applicable", "Contact"]) {
      await expect(main.getByRole("heading", { level: 2, name: new RegExp(titre) })).toBeVisible();
    }
    await expect(main).toContainText("RG LBV 2018A42050");
    await expect(main).toContainText("Vercel Inc.");
    await expect(main.getByRole("link", { name: "contact@elyoncrea.com" }).first()).toHaveAttribute("href", "mailto:contact@elyoncrea.com");
    await expect(main).not.toContainText("elyoncrea.ga");
    await checkPage(page, testInfo, "mentions-legales", errors);
  });

  test("le lien du formulaire mène à la section données personnelles", async ({ page }) => {
    await page.goto("/mentions-legales#donnees-personnelles");
    await expect(page.locator("#donnees-personnelles")).toBeInViewport();
  });

  test("le pied de page de l'accueil ouvre la page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link", { name: "Mentions légales" }).click();
    await expect(page).toHaveURL(/\/mentions-legales$/);
    await expect(page.getByRole("heading", { level: 1, name: "Mentions légales" })).toBeVisible();
  });
});
