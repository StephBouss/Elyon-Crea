import { expect, test } from "@playwright/test";
import { checkPage, trackErrors } from "./utils/layout";

test.describe("Accueil", () => {
  test("pied de page et bouton WhatsApp", async ({ page }) => {
    const { errors } = trackErrors(page);
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: "contact@elyoncrea.com" })).toHaveAttribute("href", "mailto:contact@elyoncrea.com");
    const mentions = footer.getByRole("link", { name: "Mentions légales" });
    await expect(mentions).toHaveAttribute("href", "/mentions-legales");
    await expect(footer.getByRole("link", { name: "Audit gratuit" })).toHaveAttribute("href", "/audit-gratuit");
    await expect(footer.getByRole("link", { name: "Réalisations" })).toHaveAttribute("href", "/realisations");
    await expect(footer).toContainText(`© ${new Date().getFullYear()} Elyon Créa · Libreville · Gabon`);
    await expect(footer).toContainText("sous 24h ouvrables");
    await expect(footer).not.toContainText("hello@");

    const whatsapp = page.getByRole("link", { name: "Nous écrire sur WhatsApp" });
    await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa\.me\/\d{8,}\?text=/);
    await expect(whatsapp).toHaveAttribute("target", "_blank");
    const footerWhatsApp = footer.getByRole("link", { name: "Écrire sur WhatsApp" });
    await expect(footerWhatsApp).toHaveAttribute("href", (await whatsapp.getAttribute("href"))!);
    await expect(whatsapp).toHaveCSS("opacity", "1");

    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const floatingBox = (await whatsapp.boundingBox())!;
    const mentionsBox = (await mentions.boundingBox())!;
    expect(floatingBox.width).toBe(56);
    expect(floatingBox.height).toBe(56);
    const chevauchement = mentionsBox.x < floatingBox.x + floatingBox.width
      && mentionsBox.x + mentionsBox.width > floatingBox.x
      && mentionsBox.y < floatingBox.y + floatingBox.height
      && mentionsBox.y + mentionsBox.height > floatingBox.y;
    expect(chevauchement, "WhatsApp recouvre le lien de mentions légales").toBe(false);
    await mentions.click({ trial: true });
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("la galerie est accessible depuis le Hero", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Voir nos réalisations" }).click();
    await expect(page).toHaveURL(/\/#realisations$/);
    await expect(page.locator("#realisations h2")).toBeInViewport();
    const cartes = page.locator("#realisations article:visible");
    expect(await cartes.count()).toBeGreaterThan(0);
    expect(await cartes.count()).toBeLessThanOrEqual(6);
  });

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test(`en-tête et menu plein écran (${reducedMotion})`, async ({ page }, testInfo) => {
      // Deux contrôles complets (captures pleine page et axe) d’une page très longue : plus de 30 s sur WebKit.
      test.slow();
      await page.emulateMedia({ reducedMotion });
      const { errors } = trackErrors(page);
      await page.goto("/");
      const header = page.getByRole("banner");
      await expect(header.getByRole("link", { name: "Audit gratuit" })).toBeVisible();
      await expect(header.getByRole("link", { name: "Audit gratuit" })).toHaveAttribute("href", "/audit-gratuit");
      const width = page.viewportSize()!.width;
      const trigger = header.getByRole("button", { name: "Ouvrir le menu" });
      if (width < 1024) {
        await trigger.click();
        const menu = page.getByRole("dialog", { name: "Navigation" });
        await expect(menu).toBeVisible();
        const menuTitle = menu.getByRole("heading", { name: "Navigation" });
        await expect(menuTitle).toHaveCSS("text-transform", "uppercase");
        await expect(menuTitle).toHaveCSS("font-family", /Montserrat/i);
        await expect(menu.getByRole("link", { name: "Réalisations", exact: true })).toHaveAttribute("href", "/realisations");
        await expect(menu.getByRole("link", { name: "Audit gratuit" })).toHaveAttribute("href", "/audit-gratuit");
        const box = await menu.boundingBox();
        expect(box?.width).toBe(width);
        expect(box?.height).toBe(page.viewportSize()!.height);
        await checkPage(page, testInfo, `menu-ouvert-${reducedMotion}`, errors);
        const close = menu.getByRole("button", { name: "Fermer le menu" });
        await close.focus();
        await page.keyboard.press("Shift+Tab");
        await expect(menu.getByRole("link", { name: "Audit gratuit" })).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(close).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(menu).not.toBeVisible();
        await expect(trigger).toBeFocused();
        await trigger.click();
        await expect(menu.getByRole("link", { name: "Services", exact: true })).toHaveAttribute("href", "/#services");
        await menu.getByRole("link", { name: "Services", exact: true }).click();
        await expect(menu).not.toBeVisible();
      } else {
        await expect(trigger).not.toBeVisible();
        await expect(header.getByRole("link", { name: "Services" })).toHaveAttribute("href", "/#services");
        await expect(header.getByRole("link", { name: "Réalisations" })).toHaveAttribute("href", "/realisations");
      }
      await checkPage(page, testInfo, `header-${reducedMotion}`, errors);
      if (width < 1024) {
        await trigger.click();
        await page.setViewportSize({ width: 1280, height: 900 });
        await expect(page.getByRole("dialog")).not.toBeVisible();
        await expect(header.getByRole("link", { name: "Services" })).toBeVisible();
      }
    });
  }

  test("le menu fixe laisse les sections lisibles sous l’en-tête", async ({ page }) => {
    await page.goto("/#services");
    const header = page.getByRole("banner");
    await expect(header).toBeInViewport();
    await expect(page.locator("#services-titre")).toBeInViewport();
    const barre = await header.boundingBox();
    const titre = await page.locator("#services-titre").boundingBox();
    expect(titre!.y).toBeGreaterThanOrEqual(barre!.height);
  });

  test("les onze pôles présentent les prestations au clic et au clavier", async ({ page }) => {
    await page.goto("/#services");
    const section = page.locator("#services");
    await expect(section.getByRole("article")).toHaveCount(11);
    const bouton = section.getByRole("button", { name: "Audit de marque", exact: true });
    await bouton.click();
    await expect(bouton).toHaveAttribute("aria-expanded", "true");
    await expect(section.getByText(/Analyse complète de votre image/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(bouton).toHaveAttribute("aria-expanded", "false");
    await bouton.focus();
    await page.keyboard.press("Enter");
    await expect(bouton).toHaveAttribute("aria-expanded", "true");
  });

  test("l’offre, la garantie, la FAQ et l’appel à l’audit suivent la maquette", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#offre li")).toHaveCount(6);
    await expect(page.locator("#offre")).toContainText(/990\s000\sFCFA/);
    await expect(page.getByText("Satisfaction garantie")).toBeVisible();
    const questions = page.locator("#faq details");
    await expect(questions.first()).toHaveAttribute("open", "");
    await questions.first().locator("summary").click();
    await expect(questions.first()).not.toHaveAttribute("open", "");
    await questions.first().locator("summary").press("Enter");
    await expect(questions.first().locator("p")).toBeVisible();
    await page.getByRole("link", { name: "Recevoir mon audit gratuit" }).click();
    await expect(page).toHaveURL(/\/audit-gratuit$/);
  });

  test("hero : titre unique, 4 messages et boutons", async ({ page }) => {
    const { errors } = trackErrors(page);
    await page.goto("/");
    const hero = page.locator("section[aria-labelledby='hero-titre']");
    await expect(page.getByRole("region", { name: /De la stratégie au déploiement — votre communication 360°/ })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("votre communication 360°");
    await expect(hero.getByRole("link", { name: "Démarrer mon projet" })).toHaveAttribute("href", "/audit-gratuit");
    await expect(hero.getByRole("link", { name: "Voir nos réalisations" })).toHaveAttribute("href", "#realisations");
    const message = (n: number) => hero.getByRole("button", { name: `Afficher le message ${n}` });
    await expect(message(1)).toHaveAttribute("aria-current", "true");
    await message(2).click();
    await expect(page.locator("h1")).toContainText("une identité qui marque les esprits");
    await expect(message(2)).toHaveAttribute("aria-current", "true");
    await message(4).click();
    await message(3).click();
    await expect(page.locator("h1")).toContainText("amplifiée et optimisée");
    await message(4).click();
    await expect(page.locator("h1")).toContainText("de votre communication");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(hero.locator("canvas")).toHaveAttribute("aria-hidden", "true");
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("hero : « Défiler » fait glisser la page jusqu’à la section Problème", async ({ page }, testInfo) => {
    test.skip(testInfo.project.use.viewport!.width < 1024, "le lien « Défiler » n’est affiché qu’à partir de 1024 px");
    await page.goto("/");
    const lien = page.getByRole("link", { name: "Défiler jusqu’à la section suivante" });
    await expect(lien).toHaveAttribute("href", "#probleme");
    await lien.click();
    // La section qui suit le Hero arrive juste sous l’en-tête fixe : le Hero a quitté l’écran.
    const suivante = page.locator("#probleme");
    await expect.poll(async () => (await suivante.boundingBox())!.y, { timeout: 5000 }).toBeLessThan(120);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  });

  test("hero : titre et boutons visibles avant le JavaScript et dès la première image", async ({ browser, baseURL }, testInfo) => {
    const contexte = await browser.newContext({ ...testInfo.project.use, baseURL, javaScriptEnabled: false });
    const page = await contexte.newPage();
    await page.goto("/");
    const hero = page.locator("section[aria-labelledby='hero-titre']");
    const elements = [
      page.locator("h1"),
      hero.getByRole("link", { name: "Démarrer mon projet" }),
      hero.getByRole("link", { name: "Voir nos réalisations" }),
    ];
    for (const el of elements) await expect(el).toBeVisible();
    // Pire cas : toutes les animations ramenées à leur tout premier instant (délai compris).
    await page.evaluate(() => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; }));
    for (const el of [...elements, ...await page.locator("h1 [data-mot]").all()]) {
      const { opacite, visibleRatio } = await el.evaluate((n) => {
        let o = 1;
        for (let e: Element | null = n; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
        // Part de l’élément réellement visible à travers son masque (overflow-clip) éventuel.
        const r = n.getBoundingClientRect();
        let top = r.top, bottom = r.bottom;
        for (let e = n.parentElement; e && e.tagName !== "SECTION"; e = e.parentElement) {
          if (getComputedStyle(e).overflowY !== "visible") {
            const m = e.getBoundingClientRect();
            top = Math.max(top, m.top); bottom = Math.min(bottom, m.bottom);
          }
        }
        return { opacite: o, visibleRatio: Math.max(0, bottom - top) / r.height };
      });
      expect(opacite, "opacité au premier affichage").toBeGreaterThanOrEqual(0.5);
      expect(visibleRatio, "part visible au premier affichage").toBeGreaterThanOrEqual(0.5);
    }
    await contexte.close();
  });

  test("hero : les particules sont dessinées", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => page.locator("canvas").evaluate((toile: HTMLCanvasElement) => {
      const { data } = toile.getContext("2d")!.getImageData(0, 0, toile.width, toile.height);
      let pixels = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 40) pixels++;
      return pixels;
    }), { timeout: 20_000 }).toBeGreaterThan(1000);
  });

  test("hero : défilement automatique des messages, avec pause", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/");
    const titre = page.locator("h1");
    await page.getByRole("button", { name: "Mettre les messages en pause" }).click();
    await page.mouse.move(5, 5);
    await page.waitForTimeout(8500);
    await expect(titre).toContainText("votre communication 360°");
    await page.getByRole("button", { name: "Reprendre le défilement des messages" }).click();
    await page.mouse.move(5, 5);
    await expect(titre).toContainText("une identité qui marque les esprits", { timeout: 12_000 });
  });

  test("hero : changer de message ne déplace pas les boutons", async ({ page }) => {
    await page.goto("/");
    const bouton = page.getByRole("link", { name: "Démarrer mon projet" });
    await page.waitForTimeout(2500);
    const avant = (await bouton.boundingBox())!;
    for (const n of [2, 3, 4]) {
      await page.getByRole("button", { name: `Afficher le message ${n}` }).click();
      await page.waitForTimeout(900);
      expect((await bouton.boundingBox())!.y).toBeCloseTo(avant.y, 0);
    }
  });

  test("chiffres clés retirés : ni section, ni chiffres provisoires", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Chiffres clés" })).toHaveCount(0);
    await expect(page.locator("#chiffres")).toHaveCount(0);
    const texte = await page.locator("main").innerText();
    for (const chiffre of [/\+\s?120/, /\+\s?70/, /95\s?%/]) expect(texte).not.toMatch(chiffre);
  });

  test("places limitées retirées de l’accueil", async ({ page }) => {
    await page.goto("/");
    const texte = await page.locator("main").innerText();
    for (const mention of [/Places limitées/i, /places? restantes?/i, /Disponibilités sur demande/i]) {
      expect(texte).not.toMatch(mention);
    }
  });

  test("prix HT : mention TPS sous le prix de l’offre et de chaque formule", async ({ page }) => {
    await page.goto("/");
    const mention = "Prix HT · TPS 9,5 % en sus";
    await expect(page.locator("#offre").getByText(mention, { exact: true })).toHaveCount(1);
    const cartes = page.locator("#formules article");
    const n = await cartes.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) await expect(cartes.nth(i).getByText(mention, { exact: true })).toHaveCount(1);
    // Jamais coupée en plein milieu d’un groupe : « 9,5 % » reste sur une ligne.
    const mentions = page.getByText(mention, { exact: true });
    for (const el of await mentions.all()) {
      const { largeur, parent } = await el.evaluate((n) => ({ largeur: n.scrollWidth, parent: n.clientWidth }));
      expect(largeur).toBeLessThanOrEqual(parent);
    }
  });

  test("vouvoiement et libellés corrigés", async ({ page }) => {
    await page.goto("/");
    const texte = await page.locator("main").innerText();
    expect(texte).not.toContain("Réserve ton");
    expect(texte).not.toContain("Studio Graphic");
    // Aucune forme de tutoiement isolée (les lettres accentuées comptent comme lettres).
    expect(texte).not.toMatch(/(?<![\p{L}’'])(tu|ton|ta|tes|toi|te)(?![\p{L}’'])/iu);
    await expect(page.getByRole("link", { name: "Réservez votre offre" })).toHaveAttribute("href", "/#formules");
    await expect(page.locator("#services")).toContainText("Studio graphique");
  });

  test("réalisations : le bouton WhatsApp flottant ne cache aucun « Voir le site »", async ({ page }) => {
    await page.goto("/");
    const whatsapp = page.getByRole("link", { name: "Nous écrire sur WhatsApp" });
    await expect(whatsapp).toHaveCSS("opacity", "1");
    const flottant = (await whatsapp.boundingBox())!;
    const badges = page.locator("#realisations").getByText("Voir le site");
    const n = await badges.count();
    expect(n, "aucun lien « Voir le site » trouvé : le test passerait à vide").toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const badge = badges.nth(i);
      await badge.evaluate((el) => el.scrollIntoView({ block: "end" }));
      await page.waitForTimeout(100);
      const titre = badge.locator("xpath=ancestor::article//h3");
      for (const cible of [badge, titre]) {
        const b = (await cible.boundingBox())!;
        const croise = b.x < flottant.x + flottant.width && b.x + b.width > flottant.x
          && b.y < flottant.y + flottant.height && b.y + b.height > flottant.y;
        expect(croise, `WhatsApp recouvre la carte ${i + 1}`).toBe(false);
      }
    }
  });

  test("réalisations : demande de portfolio sans lien e-mail", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#realisations");
    await expect(section.locator("a[href^='mailto:']")).toHaveCount(0);
    const demande = section.getByRole("link", { name: /portfolio/i });
    if (await demande.count()) await expect(demande).toHaveAttribute("href", /^(https:\/\/wa\.me\/\d{8,}\?text=|\/audit-gratuit$)/);
  });

  test("PC : la solution s’aligne sur le problème, sans grand vide dessous", async ({ page }, testInfo) => {
    test.skip(testInfo.project.use.viewport!.width < 1024, "colonnes côte à côte à partir de 1024 px");
    await page.goto("/");
    const mesures = await page.evaluate(() => {
      const grille = document.querySelector("#probleme > div")!.getBoundingClientRect();
      const carte = document.querySelector("#probleme .carte-lumineuse")!.getBoundingClientRect();
      return { dessus: carte.top - grille.top, dessous: grille.bottom - carte.bottom };
    });
    expect(mesures.dessous, "vide sous la carte Solution").toBeLessThan(200);
    expect(Math.abs(mesures.dessous - mesures.dessus)).toBeLessThan(120);
  });

  test("expertise : aucune ligne trouée (dernière ligne centrée ou pleine)", async ({ page }) => {
    await page.goto("/");
    const lignes = await page.locator("#services [data-cascade]").evaluate((grille) => {
      const g = grille.getBoundingClientRect();
      const parLigne = new Map<number, DOMRect[]>();
      for (const carte of Array.from(grille.children)) {
        const r = carte.getBoundingClientRect();
        const cle = Math.round(r.top);
        parLigne.set(cle, [...(parLigne.get(cle) ?? []), r]);
      }
      return [...parLigne.values()].map((cartes) => ({
        gauche: Math.min(...cartes.map((r) => r.left)) - g.left,
        droite: g.right - Math.max(...cartes.map((r) => r.right)),
      }));
    });
    for (const { gauche, droite } of lignes) expect(Math.abs(gauche - droite), JSON.stringify(lignes)).toBeLessThanOrEqual(1);
  });

  test("expertise : une infobulle ne recouvre jamais un titre de carte", async ({ page }, testInfo) => {
    test.skip(testInfo.project.use.viewport!.width < 1024, "survol à la souris sur PC");
    test.setTimeout(180_000);
    await page.goto("/");
    const boutons = await page.locator("#services article li button").all();
    for (const bouton of boutons) {
      await bouton.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await bouton.hover();
      await expect(page.locator("#services li > p:not([hidden])")).toHaveCount(1);
      // Mesures groupées dans la page : l’infobulle ouverte face à tous les titres de carte.
      const recouverts = await page.evaluate(() => {
        const b = document.querySelector("#services li > p:not([hidden])")!.getBoundingClientRect();
        return Array.from(document.querySelectorAll("#services h3"))
          .filter((h) => {
            const t = h.getBoundingClientRect();
            return b.left < t.right && b.right > t.left && b.top < t.bottom && b.bottom > t.top;
          })
          .map((h) => h.textContent);
      });
      expect(recouverts, `l’infobulle de « ${await bouton.innerText()} » recouvre un titre`).toEqual([]);
      await page.mouse.move(2, 2);
    }
  });

  test("problème → solution", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Une image qui fait « amateur »")).toBeVisible();
    await expect(page.getByRole("heading", { name: /L’Envol 360° — votre marque complète/ })).toBeAttached();
    await expect(page.getByRole("heading", { name: "Un seul interlocuteur" })).toBeAttached();
    await expect(page.getByRole("heading", { name: "Cohérent partout" })).toBeAttached();
    await expect(page.getByRole("link", { name: "Réservez votre offre" })).toHaveAttribute("href", "/#formules");
    // Sous 1024 px, le trait se trouve entre « Le problème » et « La solution ».
    const viewport = page.viewportSize();
    if (viewport && viewport.width < 1024) {
      const ys = await page.evaluate(() => {
        const y = (el: Element | null) => (el ? el.getBoundingClientRect().top : NaN);
        const section = document.querySelector("#probleme");
        return {
          probleme: y(document.querySelector("#probleme-titre")),
          trait: y(section?.querySelector("[aria-hidden='true']") ?? null),
          solution: y(section?.querySelectorAll("h2")[1] ?? null),
        };
      });
      expect(ys.probleme).toBeLessThan(ys.trait);
      expect(ys.trait).toBeLessThan(ys.solution);
    }
  });

  test("s’affiche sans erreur ni débordement", async ({ page }, testInfo) => {
    const { errors } = trackErrors(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await checkPage(page, testInfo, "accueil", errors);
  });

  test.describe("Mouvement réduit", () => {
    test.use({ reducedMotion: "reduce" });

    test("affiche l’accueil avec la préférence de mouvement réduit", async ({ page }, testInfo) => {
      const { errors } = trackErrors(page);
      await page.goto("/");
      const reducedMotion = await page.evaluate(
        () => matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
      expect(reducedMotion).toBe(true);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("button", { name: "Mettre les messages en pause" })).toBeHidden();
      await checkPage(page, testInfo, "accueil-reduced", errors);
      await page.getByRole("button", { name: "Afficher le message 2" }).click();
      await expect(page.locator("h1")).toContainText("une identité qui marque les esprits");
    });

    test("problème → solution : tout est visible, rien de figé à 0 ou 0,15", async ({ page }) => {
      await page.goto("/");
      await page.locator("#probleme").scrollIntoViewIfNeeded();
      const elements = [
        page.getByText("Une image qui fait « amateur »"),
        page.getByRole("heading", { name: /L’Envol 360° — votre marque complète/ }),
        page.getByRole("heading", { name: "Un seul interlocuteur" }),
        page.getByRole("heading", { name: "Cohérent partout" }),
        page.getByRole("link", { name: "Réservez votre offre" }),
      ];
      for (const el of elements) {
        await expect(el).toBeVisible();
        // Opacité effective : produit des opacités jusqu'à la section.
        const opacite = await el.evaluate((n) => {
          let o = 1;
          for (let e: Element | null = n; e && e.id !== "probleme"; e = e.parentElement) {
            o *= parseFloat(getComputedStyle(e).opacity);
          }
          return o;
        });
        expect(opacite).toBe(1);
      }
    });
  });
});
