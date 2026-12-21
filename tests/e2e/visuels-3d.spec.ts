import { expect, test, type Page } from "@playwright/test";
import { trackErrors } from "./utils/layout";

/** Fait défiler jusqu'à l'image puis attend qu'elle soit réellement chargée. */
async function expectImageChargee(page: Page, selecteur: string) {
  const image = page.locator(selecteur).first();
  // evaluate plutôt que scrollIntoViewIfNeeded : l’image flotte en continu, Playwright ne la jugerait jamais « stable ».
  await image.evaluate((img) => img.scrollIntoView({ block: "center" }));
  await expect.poll(
    () => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
    { timeout: 15_000 },
  ).toBe(true);
}

/** Nombre d'animations CSS en cours sur les objets flottants. */
const animationsFlottantes = (page: Page) =>
  page.locator(".objet-flottant").evaluateAll((elements) =>
    elements.reduce((total, el) => total + el.getAnimations().length, 0));

test.describe("Objets 3D de l’accueil", () => {
  test("problème → solution : l’ampoule-colibri est chargée et décrite", async ({ page }) => {
    const { errors } = trackErrors(page);
    await page.goto("/");
    await expectImageChargee(page, "#probleme [data-objet-3d] img");
    await expect(page.locator("#probleme [data-objet-3d] img")).toHaveAttribute("alt", /ampoule/i);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("offre : l’anneau 360° est chargé, entre la liste et la carte prix", async ({ page }) => {
    await page.goto("/");
    await expectImageChargee(page, "#offre [data-objet-3d] img");
    await expect(page.locator("#offre [data-objet-3d] img")).toHaveAttribute("alt", /anneau/i);
    // La liste garde exactement ses 6 éléments.
    await expect(page.locator("#offre li")).toHaveCount(6);
    const ys = await page.evaluate(() => {
      const y = (el: Element | null) => (el ? el.getBoundingClientRect().top : NaN);
      return {
        liste: y(document.querySelector("#offre ul")),
        anneau: y(document.querySelector("#offre [data-objet-3d]")),
      };
    });
    expect(ys.liste).toBeLessThan(ys.anneau);
  });

  test("expertise en sombre, suivie du bandeau de plumes décoratif", async ({ page }) => {
    await page.goto("/");
    const services = page.locator("#services");
    await expect(services).not.toHaveClass(/theme-clair/);
    await expect(services.getByRole("article")).toHaveCount(11);
    const bandeau = page.locator("[data-bandeau-plumes]");
    await expect(bandeau).toHaveAttribute("aria-hidden", "true");
    await expectImageChargee(page, "[data-bandeau-plumes] img");
    await expect(page.locator("[data-bandeau-plumes] img")).toHaveAttribute("alt", "");
    // Le bandeau suit directement la section Expertise.
    const suivant = await services.evaluate((s) => s.nextElementSibling?.hasAttribute("data-bandeau-plumes"));
    expect(suivant).toBe(true);
  });

  test("appel final : colibri de verre en fond, bouton vers l’audit", async ({ page }) => {
    await page.goto("/");
    const appel = page.locator("section[aria-labelledby='appel-titre']");
    await expectImageChargee(page, "[data-fond-cta] img");
    await expect(appel.locator("[data-fond-cta]")).toHaveAttribute("aria-hidden", "true");
    await expect(appel.locator("[data-fond-cta] img")).toHaveAttribute("alt", "");
    await expect(appel.getByRole("link", { name: "Recevoir mon audit gratuit" })).toHaveAttribute("href", "/audit-gratuit");
    await expect(appel.getByRole("link", { name: "Découvrir L’Envol 360°" })).toHaveAttribute("href", "#offre");
  });

  test("accents décoratifs : masqués des lecteurs d’écran, visibles seulement sur grand écran", async ({ page }, testInfo) => {
    await page.goto("/");
    const accents = page.locator("[data-accent]");
    await expect(accents).toHaveCount(5);
    for (const accent of await accents.all()) await expect(accent).toHaveAttribute("aria-hidden", "true");
    const largeur = testInfo.project.use.viewport!.width;
    if (largeur >= 1280) await expect(accents.first()).toBeVisible();
    else await expect(accents.first()).toBeHidden();
  });

  test("les objets flottent quand le mouvement est autorisé", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.locator("#probleme [data-objet-3d]").scrollIntoViewIfNeeded();
    expect(await animationsFlottantes(page)).toBeGreaterThan(0);
  });

  test.describe("Mouvement réduit", () => {
    test.use({ reducedMotion: "reduce" });

    test("aucun objet ne flotte ni ne bouge", async ({ page }) => {
      await page.goto("/");
      await page.locator("#probleme [data-objet-3d]").scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      expect(await animationsFlottantes(page)).toBe(0);
      const transformations = await page.locator("[data-objet-3d]").evaluateAll((elements) =>
        elements.map((el) => getComputedStyle(el).transform));
      for (const t of transformations) expect(t).toBe("none");
    });
  });
});
