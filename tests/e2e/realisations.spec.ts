import { expect, test } from "@playwright/test";
import { checkPage, trackErrors } from "./utils/layout";

test.describe("Réalisations", () => {
  test("s'affiche sans erreur ni débordement", async ({ page }, testInfo) => {
    const { errors } = trackErrors(page);
    await page.goto("/realisations");
    const main = page.getByRole("main");
    await expect(page.getByRole("heading", { level: 1, name: "Des projets qui font la différence" })).toBeVisible();
    await expect(main.getByRole("navigation", { name: "Fil d'Ariane" }).getByRole("link", { name: "Accueil" })).toHaveAttribute("href", "/");

    // Chiffres clés retirés à la demande de Steph ; lien vers l'audit.
    await expect(main).not.toContainText(/Projets livrés|Taux de satisfaction/);
    await expect(main.getByRole("link", { name: "Discuter de votre projet" })).toHaveAttribute("href", "/audit-gratuit");

    // Les projets publiés, chacun avec son lien externe en nouvel onglet.
    const cartes = main.locator("article");
    expect(await cartes.count()).toBeGreaterThan(0);
    const liens = main.locator("article a[target=_blank]");
    for (const lien of await liens.all()) {
      await expect(lien).toHaveAttribute("rel", /noopener/);
      await expect(lien).toHaveAttribute("href", /^https:\/\//);
    }
    // Aucun contenu fictif de la maquette.
    await expect(main).not.toContainText(/Gabon Oil|Moov Africa|BGFI|TotalEnergies|Total Energies|SEEG|À CONFIRMER/);
    await expect(main.getByRole("link", { name: "Demander mon audit gratuit" })).toHaveAttribute("href", "/audit-gratuit");

    // Filtres : seulement s'il y a au moins 2 métiers ; « Tous » est alors actif par défaut.
    const filtres = main.getByRole("group", { name: "Filtrer par métier" });
    if (await filtres.count()) {
      await expect(filtres.getByRole("button", { name: "Tous" })).toHaveAttribute("aria-pressed", "true");
      expect(await filtres.getByRole("button").count()).toBeGreaterThanOrEqual(3);
      // Un filtre réduit la liste, « Tous » la rétablit.
      const total = await cartes.count();
      await filtres.getByRole("button").nth(1).click();
      await expect(filtres.getByRole("button").nth(1)).toHaveAttribute("aria-pressed", "true");
      expect(await cartes.count()).toBeLessThan(total);
      await filtres.getByRole("button", { name: "Tous" }).click();
      await expect(cartes).toHaveCount(total);
    }
    await checkPage(page, testInfo, "realisations", errors);
  });

  test("la vidéo se charge seulement au clic", async ({ page }) => {
    await page.goto("/realisations");
    const lire = page.getByRole("button", { name: /^Lire la vidéo/ });
    test.skip((await lire.count()) === 0, "Aucune vidéo publiée");
    await expect(page.locator("main video")).toHaveCount(0);
    await lire.first().click();
    const video = page.locator("main video");
    await expect(video).toBeVisible();
    const src = await video.getAttribute("src");
    expect((await page.request.head(src!)).ok()).toBe(true);
  });

  test("le menu de l'accueil ouvre la page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link", { name: "Réalisations" }).click();
    await expect(page).toHaveURL(/\/realisations$/);
    await expect(page.getByRole("heading", { level: 1, name: "Des projets qui font la différence" })).toBeVisible();
  });
});
