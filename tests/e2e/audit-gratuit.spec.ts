import { expect, test, type Page } from "@playwright/test";
import { checkPage, expectNoHorizontalScroll, expectNoOverflow, trackErrors } from "./utils/layout";

async function remplir(page: Page) {
  await page.getByLabel("Votre nom").fill("Awa Ndong");
  await page.getByLabel("Adresse e-mail").fill("awa@exemple.ga");
  await page.getByLabel("Nom de l'entreprise").fill("Boutique Awa");
  await page.getByLabel("Secteur d'activité").selectOption("Commerce & Distribution");
  await page.getByLabel("Téléphone").fill("+241 77 12 34 56");
  await page.getByLabel("Budget annuel (XAF)").selectOption("500k-2m");
  await page.getByLabel("Refondre mon identité visuelle").check();
  await page.getByLabel(/J'accepte la politique de confidentialité/).check();
}

test.describe("Audit gratuit", () => {
  test("s'affiche sans erreur ni débordement", async ({ page }, testInfo) => {
    const { errors } = trackErrors(page);
    await page.goto("/audit-gratuit");
    await expect(page.getByRole("heading", { level: 1, name: "Prêt à décupler votre impact ?" })).toBeVisible();
    await checkPage(page, testInfo, "audit-gratuit", errors);
  });

  test("affiche les erreurs en français sous les champs", async ({ page }) => {
    await page.goto("/audit-gratuit");
    await page.getByRole("button", { name: "Recevoir mon audit gratuit" }).click();
    await expect(page.getByText("Indiquez votre nom.")).toBeVisible();
    await expect(page.getByText("Adresse e-mail invalide.")).toBeVisible();
    await expect(page.getByText("Cochez au moins un besoin.")).toBeVisible();
    await expect(page.getByText("Vous devez accepter la politique de confidentialité.")).toBeVisible();
    await expect(page.getByLabel("Votre nom")).toHaveAttribute("aria-invalid", "true");
  });

  test("téléphone invalide", async ({ page }) => {
    await page.goto("/audit-gratuit");
    await page.getByLabel("Téléphone").fill("12");
    await page.getByLabel("Téléphone").blur();
    await expect(page.getByText("Numéro de téléphone invalide.")).toBeVisible();
  });

  test("envoi réussi avec un fichier joint → écran de succès + WhatsApp", async ({ page }) => {
    let corps: Record<string, unknown> | null = null;
    await page.route("**/api/audit/upload-urls", (r) =>
      r.fulfill({ json: { uploadId: "3f1c2b9e-8a4d-4c7b-9f0e-1a2b3c4d5e6f", uploads: [{ path: "3f1c2b9e-8a4d-4c7b-9f0e-1a2b3c4d5e6f/1-logo.png", token: "t" }] } }));
    await page.route("**/storage/v1/object/upload/sign/**", (r) => r.fulfill({ json: { Key: "audit-fichiers/x" } }));
    await page.route("**/api/audit", async (r) => { corps = r.request().postDataJSON(); await r.fulfill({ json: { ok: true, id: "d1" } }); });

    await page.goto("/audit-gratuit");
    await remplir(page);
    await page.locator('input[type="file"]').first().setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: Buffer.from([137, 80, 78, 71]) });
    await expect(page.getByText("logo.png")).toBeVisible();
    await page.getByRole("button", { name: "Recevoir mon audit gratuit" }).click();

    await expect(page.getByRole("heading", { name: /Merci Awa Ndong/ })).toBeVisible();
    await expect(page.getByRole("main").getByText(/Nous vous répondons sous 24h ouvrables/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Continuer sur WhatsApp" })).toHaveAttribute("href", /wa\.me/);
    expect(corps).toMatchObject({ uploadId: "3f1c2b9e-8a4d-4c7b-9f0e-1a2b3c4d5e6f", fichiers: ["3f1c2b9e-8a4d-4c7b-9f0e-1a2b3c4d5e6f/1-logo.png"], consentMarketing: false });
  });

  test("refuse un fichier trop lourd sans l'envoyer", async ({ page }) => {
    await page.goto("/audit-gratuit");
    await page.locator('input[type="file"]').first().setInputFiles({ name: "gros.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(10 * 1024 * 1024 + 1) });
    await expect(page.getByText("10 Mo maximum par fichier.")).toBeVisible();
    await expect(page.getByText("gros.pdf")).toHaveCount(0);
  });

  test("erreur serveur → message clair et WhatsApp de secours", async ({ page }) => {
    await page.route("**/api/audit", (r) => r.fulfill({ status: 500, json: { ok: false, code: "enregistrement_impossible" } }));
    await page.goto("/audit-gratuit");
    await remplir(page);
    await page.getByRole("button", { name: "Recevoir mon audit gratuit" }).click();
    const alerte = page.getByRole("alert").filter({ hasText: "L'envoi a échoué" });
    await expect(alerte).toBeVisible();
    await expect(alerte.getByRole("link", { name: "Écrire sur WhatsApp" })).toBeVisible();
  });

  test("la formule choisie sur l'accueil est affichée et envoyée avec la demande", async ({ page }) => {
    let corps: Record<string, unknown> | null = null;
    await page.route("**/api/audit", async (r) => { corps = r.request().postDataJSON(); await r.fulfill({ json: { ok: true, id: "d1" } }); });
    await page.goto("/audit-gratuit?formule=envol-web");
    await expect(page.getByText("Formule choisie : Envol Web")).toBeVisible();
    await expectNoHorizontalScroll(page);
    await expectNoOverflow(page, "form");
    await remplir(page);
    await page.getByRole("button", { name: "Recevoir mon audit gratuit" }).click();
    await expect(page.getByRole("heading", { name: /Merci Awa Ndong/ })).toBeVisible();
    expect(corps).toMatchObject({ formule: "envol-web" });
  });

  test("une formule inconnue est ignorée sans message", async ({ page }) => {
    let corps: Record<string, unknown> | null = null;
    await page.route("**/api/audit", async (r) => { corps = r.request().postDataJSON(); await r.fulfill({ json: { ok: true, id: "d1" } }); });
    await page.goto("/audit-gratuit?formule=pirate");
    await expect(page.getByLabel("Votre nom")).toBeVisible();
    await expect(page.getByText("Formule choisie")).toHaveCount(0);
    await remplir(page);
    await page.getByRole("button", { name: "Recevoir mon audit gratuit" }).click();
    await expect(page.getByRole("heading", { name: /Merci Awa Ndong/ })).toBeVisible();
    expect(corps).toMatchObject({ formule: null });
  });

  test("les besoins « Site vitrine » et « IA » sont cochables", async ({ page }) => {
    await page.goto("/audit-gratuit");
    for (const besoin of ["Site vitrine / landing page", "Intelligence artificielle (IA)"]) {
      await page.getByLabel(besoin).check();
      await expect(page.getByLabel(besoin)).toBeChecked();
    }
  });

  test("les boutons des formules de l'accueil transmettent la formule", async ({ page }) => {
    await page.goto("/");
    const liens = page.locator("#formules article a, #offre a[href^='/audit-gratuit']");
    expect(await liens.count()).toBeGreaterThan(0);
    for (const href of await liens.evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
      expect(href).toMatch(/^\/audit-gratuit\?formule=envol-[a-z0-9-]+$/);
    }
  });

  test("trop de fichiers envoyés → message en français", async ({ page }) => {
    await page.route("**/api/audit/upload-urls", (r) =>
      r.fulfill({ status: 429, json: { erreur: "Trop de fichiers envoyés en peu de temps. Réessayez dans une heure ou écrivez-nous sur WhatsApp." } }));
    await page.goto("/audit-gratuit");
    await remplir(page);
    await page.locator('input[type="file"]').first().setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: Buffer.from([137, 80, 78, 71]) });
    await page.getByRole("button", { name: "Recevoir mon audit gratuit" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Trop de fichiers envoyés en peu de temps." })).toBeVisible();
  });

  test("le serveur refuse trop de fichiers ou un format interdit avant toute URL d'envoi", async ({ request }) => {
    const fichier = { nom: "logo.png", taille: 1000, type: "image/png" };
    const trop = await request.post("/api/audit/upload-urls", { data: { fichiers: Array(6).fill(fichier) } });
    expect(trop.status()).toBe(400);
    expect((await trop.json()).erreur).toBe("5 fichiers maximum.");
    const format = await request.post("/api/audit/upload-urls", { data: { fichiers: [{ ...fichier, type: "text/html" }] } });
    expect(format.status()).toBe(400);
    const lourd = await request.post("/api/audit/upload-urls", { data: { fichiers: [{ ...fichier, taille: 10 * 1024 * 1024 + 1 }] } });
    expect((await lourd.json()).erreur).toBe("10 Mo maximum par fichier.");
  });

  test("la purge des fichiers refuse un appel sans le secret du cron", async ({ request }) => {
    expect((await request.get("/api/cron/purge-fichiers")).status()).toBe(401);
    const faux = await request.get("/api/cron/purge-fichiers", { headers: { authorization: "Bearer faux" } });
    expect(faux.status()).toBe(401);
  });

  test("le bouton WhatsApp flottant ne cache pas le bouton d'envoi", async ({ page }) => {
    await page.goto("/audit-gratuit");
    const envoyer = page.getByRole("button", { name: "Recevoir mon audit gratuit" });
    await envoyer.scrollIntoViewIfNeeded();
    const a = await envoyer.boundingBox();
    const b = await page.getByRole("link", { name: "Nous écrire sur WhatsApp" }).boundingBox();
    const chevauche = a && b && a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
    expect(chevauche).toBeFalsy();
  });
});
