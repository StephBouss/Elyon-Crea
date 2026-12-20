# Objets 3D en verre sur l'accueil — plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** donner de la profondeur à l'accueil avec 4 grands visuels 3D en verre (A3, O2, A2, A1) et de petits accents, légèrement animés, sans toucher au Hero ni au contenu.

**Architecture :** les PNG Higgsfield sont convertis en WebP par un script sharp dans `public/images/visuels/`, importés en statique dans des composants serveur. Un composant `ObjetFlottant` pose des attributs (`data-parallaxe`, `data-inclinaison`) ; `AnimationsAccueil` (GSAP, déjà en place) anime parallaxe et inclinaison ; le flottement est une animation CSS active seulement sans « réduire les animations ».

**Tech Stack :** Next.js 16 (App Router), next/image, Tailwind v4, GSAP + ScrollTrigger (`@/lib/gsap`), sharp + tsx (scripts), Playwright + axe.

**Spec :** `docs/superpowers/specs/2026-12-20-objets-3d-accueil-design.md`

## Global Constraints

- Hero (constellation) inchangé. Textes, prix, FAQ, données Supabase inchangés.
- Aucune vidéo, aucun WebGL, aucune nouvelle dépendance.
- Animer uniquement `transform` et `opacity` ; flottement ± 8 px sur 6 s ; parallaxe ≈ ± 8 % ; inclinaison ≤ 6°, seulement avec `(hover: hover) and (pointer: fine)`.
- `prefers-reduced-motion: reduce` → aucun mouvement (ni flottement, ni parallaxe, ni inclinaison).
- A3 et O2 : `alt` descriptif court en français. A1, A2 et accents : `alt=""` et `aria-hidden`.
- Aucun dégradé sur les boutons ni les textes ; halos et masques de fondu admis.
- Pas de `overflow-x-hidden` sur `body`/`html`. Zéro défilement horizontal aux 7 largeurs.
- ≤ 150 Ko par image servie sur mobile ; Lighthouse mobile performance ≥ 90.
- Jamais de couleur en dur dans un composant : tokens (`deep`, `deep-2`, `raised`, `line`, `magenta`, `magenta-dark`, `magenta-text-dark`, `cyan`).
- Les PNG sources de `design/higgsfield/` ne sont **jamais commités**.
- Travail dans un worktree séparé (une autre session modifie l'accueil). Tests Playwright avec `PLAYWRIGHT_PORT=3190` pour ne pas réutiliser le serveur de l'autre session.
- Commits en français, terminés par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `scripts/preparer-visuels.ts` (créé) | PNG → WebP optimisés + 2 plumes recadrées |
| `public/images/visuels/*.webp` (créés) | `ampoule-colibri`, `anneau-360`, `plumes`, `colibri-verre`, `plume-1`, `plume-2` |
| `components/accueil/objet-flottant.tsx` (créé) | Grand visuel flottant (A3, O2) |
| `components/accueil/bandeau-plumes.tsx` (créé) | Bandeau A2 sous Expertise |
| `components/accueil/accents.tsx` (créé) | `AccentPlume`, `SphereChrome` |
| `app/(accueil)/effets.css` | `.objet-flottant`, `.fondu-bords`, `.fondu-bandeau`, `.voile-cta`, `.sphere-chrome` |
| `components/accueil/animations.tsx` | Inclinaison vers la souris |
| `components/accueil/sections.tsx` | A3 dans `ProblemeSolution`, A1 dans `AppelAudit`, accent FAQ |
| `components/accueil/offres.tsx` | O2 dans `ContenuOffre`, accents Formules |
| `components/accueil/expertise.tsx`, `prestations.tsx` | Expertise en sombre |
| `components/accueil/portfolio.tsx` | Accent Réalisations |
| `app/(accueil)/page.tsx` | Insertion de `BandeauPlumes` |
| `tests/e2e/visuels-3d.spec.ts` (créé) | Visuels chargés, mouvement réduit |
| `TACHES.md` | Lot 4d |

---

### Task 0 : Espace de travail isolé et coordination

**Files :** aucun fichier du dépôt.

- [ ] **Step 1 : Prévenir l'autre session**

Lister les sessions (ListAgents). Si `site-web-ec-f6` est active, lui envoyer (SendMessage) :
« Je démarre le Lot 4d (objets 3D) dans un worktree séparé, branche `etape1/objets-3d`. Je modifierai sections.tsx (ProblemeSolution, AppelAudit, Faq), offres.tsx, expertise.tsx, prestations.tsx, portfolio.tsx, animations.tsx, effets.css et page.tsx. Préviens-moi si tu touches ces fichiers, et commite ton travail avant que je fusionne. »

- [ ] **Step 2 : Créer le worktree depuis la branche à jour**

```bash
cd "d:/APPLICATION/Elyon Crea/Site web EC"
git fetch origin
git status --short   # seuls docs/ et design/higgsfield/ doivent apparaître
git worktree add "../Site web EC - objets 3d" -b etape1/objets-3d etape1/lot-1-fondations
```
Expected : `Preparing worktree (new branch 'etape1/objets-3d')`.

- [ ] **Step 3 : Copier les fichiers non suivis et installer**

```bash
cd "d:/APPLICATION/Elyon Crea/Site web EC - objets 3d"
cp "../Site web EC/.env.local" .env.local
mkdir -p design/higgsfield && cp -r "../Site web EC/design/higgsfield/essais" design/higgsfield/
npm install
```
Expected : `design/higgsfield/essais/` contient `A1-colibri-verre.png`, `A2-plumes-flottantes.png`, `A3-ampoule-colibri.png`, `O2-anneau-360-plumes.png` ; `npm install` sans erreur.

- [ ] **Step 4 : Vérifier la base**

```bash
npm run build && npm run lint && npm run test
```
Expected : tout passe. Sinon, s'arrêter et signaler (la base doit être verte avant de commencer).

Toutes les tâches suivantes se font **dans ce worktree**.

---

### Task 1 : Script de préparation des visuels

**Files :**
- Create : `scripts/preparer-visuels.ts`
- Modify : `package.json` (script `visuels`)
- Create : `public/images/visuels/{ampoule-colibri,anneau-360,plumes,colibri-verre,plume-1,plume-2}.webp`

**Interfaces :**
- Produces : les 6 fichiers WebP ci-dessus, importés en statique par les tâches 2 à 6 via `@/public/images/visuels/<nom>.webp`.

- [ ] **Step 1 : Écrire le script**

`scripts/preparer-visuels.ts` :
```ts
/**
 * Prépare les visuels 3D de l'accueil à partir des PNG Higgsfield (non commités, trop lourds).
 * Usage : npm run visuels   (sources dans design/higgsfield/essais/)
 * Sortie : public/images/visuels/*.webp — next/image produit ensuite l'AVIF/WebP à la bonne taille.
 */
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = path.join("design", "higgsfield", "essais");
const CIBLE = path.join("public", "images", "visuels");
const QUALITE = 85;

const VISUELS = [
  { source: "A3-ampoule-colibri.png", cible: "ampoule-colibri.webp", largeur: 1200 }, // 4:5
  { source: "O2-anneau-360-plumes.png", cible: "anneau-360.webp", largeur: 1200 },   // 4:5
  { source: "A2-plumes-flottantes.png", cible: "plumes.webp", largeur: 1600 },       // 16:9
  { source: "A1-colibri-verre.png", cible: "colibri-verre.webp", largeur: 1600 },    // 16:9
] as const;

/** Plumes isolées, découpées dans A2 (coordonnées de l'image d'origine 2720 × 1530). */
const PLUMES = [
  { cible: "plume-1.webp", zone: { left: 549, top: 496, width: 686, height: 655 } },
  { cible: "plume-2.webp", zone: { left: 1510, top: 438, width: 676, height: 745 } },
] as const;

async function afficherPoids(fichier: string) {
  const { size } = await stat(fichier);
  console.log(`${path.basename(fichier)} : ${Math.round(size / 1024)} Ko`);
}

async function main() {
  await mkdir(CIBLE, { recursive: true });

  for (const { source, cible, largeur } of VISUELS) {
    const sortie = path.join(CIBLE, cible);
    await sharp(path.join(SOURCE, source))
      .resize({ width: largeur, withoutEnlargement: true })
      .webp({ quality: QUALITE })
      .toFile(sortie);
    await afficherPoids(sortie);
  }

  for (const { cible, zone } of PLUMES) {
    const sortie = path.join(CIBLE, cible);
    await sharp(path.join(SOURCE, "A2-plumes-flottantes.png"))
      .extract(zone)
      .resize({ width: 400 })
      .webp({ quality: QUALITE })
      .toFile(sortie);
    await afficherPoids(sortie);
  }
}

main().catch((erreur) => {
  console.error(erreur);
  process.exit(1);
});
```

- [ ] **Step 2 : Ajouter le script npm**

Dans `package.json`, section `scripts`, après `"og-image": ...` :
```json
    "og-image": "tsx scripts/generate-og-image.ts",
    "visuels": "tsx scripts/preparer-visuels.ts"
```

- [ ] **Step 3 : Lancer et vérifier**

```bash
npm run visuels
```
Expected : 6 lignes `<nom>.webp : N Ko`, chaque fichier < 400 Ko (next/image réduira à ≤ 150 Ko sur mobile).

- [ ] **Step 4 : Contrôle visuel des plumes recadrées**

Ouvrir `public/images/visuels/plume-1.webp` et `plume-2.webp` (outil Read). Chaque image doit contenir une plume entière, sans morceau coupé net sur un bord. Si une plume est coupée, élargir la `zone` de 40 px du côté concerné et relancer le Step 3.

- [ ] **Step 5 : Commit**

```bash
git add scripts/preparer-visuels.ts package.json public/images/visuels
git commit -m "feat: script de préparation des visuels 3D (WebP optimisés et plumes recadrées)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2 : Composant ObjetFlottant + A3 dans Problème → Solution

**Files :**
- Create : `components/accueil/objet-flottant.tsx`
- Modify : `app/(accueil)/effets.css` (fin du fichier)
- Modify : `components/accueil/animations.tsx` (branche `if (souris)`, commentaire d'en-tête)
- Modify : `components/accueil/sections.tsx` (`ProblemeSolution`, colonne de gauche)
- Create : `tests/e2e/visuels-3d.spec.ts`

**Interfaces :**
- Consumes : `public/images/visuels/ampoule-colibri.webp` (Task 1).
- Produces :
  ```ts
  export function ObjetFlottant(props: {
    image: StaticImageData; // import statique
    alt: string;            // "" = décoratif → aria-hidden
    sizes: string;
    className?: string;
    parallaxe?: number;     // yPercent, défaut -8
    inclinaison?: boolean;  // défaut true
  }): JSX.Element
  ```
  DOM : `div[data-objet-3d][data-parallaxe][data-inclinaison] > div.objet-flottant > img.fondu-bords`.
  Classes CSS : `.objet-flottant`, `.fondu-bords`. Helper de test `expectImageChargee(page, selecteur)`.

- [ ] **Step 1 : Écrire le test qui échoue**

`tests/e2e/visuels-3d.spec.ts` :
```ts
import { expect, test, type Page } from "@playwright/test";
import { trackErrors } from "./utils/layout";

/** Fait défiler jusqu'à l'image puis attend qu'elle soit réellement chargée. */
async function expectImageChargee(page: Page, selecteur: string) {
  const image = page.locator(selecteur).first();
  await image.scrollIntoViewIfNeeded();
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
```

- [ ] **Step 2 : Lancer le test pour vérifier qu'il échoue**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts --project=chromium-390 --project=chromium-1440
```
Expected : FAIL (aucun élément `#probleme [data-objet-3d] img`).

- [ ] **Step 3 : Ajouter la CSS**

À la fin de `app/(accueil)/effets.css` :
```css
/*
 * Objets 3D en verre (Lot 4d). Le conteneur [data-objet-3d] reçoit parallaxe et inclinaison (GSAP) ;
 * l'enfant .objet-flottant porte le flottement CSS, pour que les deux transformations ne se gênent pas.
 */
@media (prefers-reduced-motion: no-preference) {
  .objet-flottant { animation: flotter 6s ease-in-out infinite; }
}
@keyframes flotter { 50% { transform: translate3d(0, -8px, 0); } }

/* Bords de l'image fondus dans le fond aubergine : aucun rectangle visible. */
.fondu-bords { mask-image: radial-gradient(closest-side, #000 72%, transparent); }
```

- [ ] **Step 4 : Créer le composant**

`components/accueil/objet-flottant.tsx` :
```tsx
import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

/**
 * Grand objet 3D en verre (image fixe) qui flotte doucement, suit le défilement et s'incline vers la souris.
 * Composant serveur : les mouvements sont posés par AnimationsAccueil (data-parallaxe, data-inclinaison)
 * et par la classe .objet-flottant (effets.css). Avec « réduire les animations », il reste immobile.
 */
export function ObjetFlottant({ image, alt, sizes, className, parallaxe = -8, inclinaison = true }: {
  image: StaticImageData;
  /** Texte alternatif ; vide si l'image est purement décorative. */
  alt: string;
  sizes: string;
  className?: string;
  parallaxe?: number;
  inclinaison?: boolean;
}) {
  return (
    <div
      data-objet-3d
      data-parallaxe={parallaxe}
      data-inclinaison={inclinaison || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn("relative", className)}
    >
      <div className="objet-flottant">
        <Image src={image} alt={alt} sizes={sizes} className="fondu-bords h-auto w-full" />
      </div>
    </div>
  );
}
```

- [ ] **Step 5 : Ajouter l'inclinaison dans AnimationsAccueil**

Dans `components/accueil/animations.tsx`, ajouter à la liste du commentaire d'en-tête, après la ligne `data-magnetique` :
```ts
 * - `data-inclinaison` : l'objet 3D s'incline légèrement vers la souris (6° au plus) ;
```
Puis, dans le bloc `if (souris) { ... }`, après la boucle `for (const bouton of tous("[data-magnetique]")) { ... }` (avant l'accolade fermante du `if`) :
```ts
        for (const objet of tous("[data-inclinaison]")) {
          gsap.set(objet, { transformPerspective: 900 });
          const rx = gsap.quickTo(objet, "rotationX", { duration: 0.8, ease: "power3.out" });
          const ry = gsap.quickTo(objet, "rotationY", { duration: 0.8, ease: "power3.out" });
          const pencher = (e: PointerEvent) => {
            const r = objet.getBoundingClientRect();
            // -0,5 à 0,5 de part et d'autre du centre → ± 6°.
            ry(((e.clientX - r.left) / r.width - 0.5) * 12);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
          };
          const redresser = () => { rx(0); ry(0); };
          objet.addEventListener("pointermove", pencher);
          objet.addEventListener("pointerleave", redresser);
          nettoyages.push(() => {
            objet.removeEventListener("pointermove", pencher);
            objet.removeEventListener("pointerleave", redresser);
          });
        }
```

- [ ] **Step 6 : Placer A3 dans ProblemeSolution**

Dans `components/accueil/sections.tsx`, ajouter les imports (après `import Link from "next/link";`) :
```tsx
import ampouleColibri from "@/public/images/visuels/ampoule-colibri.webp";
```
et, avec les imports locaux :
```tsx
import { ObjetFlottant } from "./objet-flottant";
```
Dans `ProblemeSolution`, à l'intérieur de `<div className="min-w-0 lg:py-12">`, juste après le `<p data-apparition ...>…</p>` du problème :
```tsx
          <ObjetFlottant
            image={ampouleColibri}
            alt="Ampoule en verre lumineuse où se pose un colibri : l’idée qui prend son envol"
            sizes="(min-width: 1024px) 28rem, (min-width: 768px) 420px, 300px"
            className="mx-auto mt-10 w-full max-w-[300px] md:max-w-[420px] lg:mt-12 lg:max-w-md"
          />
```
Rendus attendus : PC → sous le texte dans la colonne de gauche, carte Solution à droite ; tablette → centré, 420 px max ; mobile → centré, 300 px max, avant le trait et la carte Solution. L'image n'est pas `aria-hidden` (elle a un alt) : le test « problème → solution » qui cherche le premier `[aria-hidden='true']` de la section continue de trouver le trait.

- [ ] **Step 7 : Lancer les tests**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts tests/e2e/accueil.spec.ts --project=chromium-390 --project=chromium-768 --project=chromium-1440
```
Expected : PASS (y compris « problème → solution » et « s’affiche sans erreur ni débordement »).

- [ ] **Step 8 : Contrôle visuel**

Regarder `tests/screenshots/accueil-*` à 390, 768 et 1440 : l'ampoule se fond dans le fond (aucun bord rectangulaire), aucun texte recouvert.

- [ ] **Step 9 : Commit**

```bash
npm run lint
git add components/accueil/objet-flottant.tsx components/accueil/animations.tsx components/accueil/sections.tsx "app/(accueil)/effets.css" tests/e2e/visuels-3d.spec.ts
git commit -m "feat: objet 3D flottant (ampoule-colibri) dans Problème → Solution

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3 : Anneau 360° (O2) dans l'Offre

**Files :**
- Modify : `components/accueil/offres.tsx` (`ContenuOffre`)
- Modify : `tests/e2e/visuels-3d.spec.ts`

**Interfaces :**
- Consumes : `ObjetFlottant` (Task 2), `public/images/visuels/anneau-360.webp` (Task 1), `expectImageChargee` (Task 2).

- [ ] **Step 1 : Ajouter le test qui échoue**

Dans `tests/e2e/visuels-3d.spec.ts`, après le test « problème → solution … » :
```ts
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
```

- [ ] **Step 2 : Vérifier qu'il échoue**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts -g "offre" --project=chromium-390
```
Expected : FAIL (aucun `#offre [data-objet-3d] img`).

- [ ] **Step 3 : Placer O2**

Dans `components/accueil/offres.tsx`, ajouter les imports :
```tsx
import anneau360 from "@/public/images/visuels/anneau-360.webp";
import { ObjetFlottant } from "./objet-flottant";
```
Remplacer le `<ul data-cascade className="border-t border-line">{…}</ul>` de `ContenuOffre` par un bloc qui garde la liste à l'identique et ajoute O2 dessous :
```tsx
          <div className="min-w-0">
            <ul data-cascade className="border-t border-line">{STACK_ITEMS.map(({ label, valeur }) => (
              <li key={label} className="group flex items-center gap-3 border-b border-line py-5 transition-colors hover:bg-white/[0.03] md:gap-5 md:py-6">
                <Coche />
                <span className="min-w-0 flex-1 text-ink">{label}</span>
                <strong className="shrink-0 font-display text-[0.9375rem] font-semibold whitespace-nowrap text-ink-muted transition-colors group-hover:text-ink md:text-base">{formatFCFA(valeur)}</strong>
              </li>
            ))}</ul>
            <ObjetFlottant
              image={anneau360}
              alt="Anneau lumineux 360° entouré des objets de la marque en verre irisé"
              sizes="(min-width: 1024px) 28rem, (min-width: 768px) 420px, 300px"
              className="mx-auto mt-10 w-full max-w-[300px] md:max-w-[420px] lg:mt-14 lg:max-w-md"
            />
          </div>
```
Rendus attendus : PC → colonne de gauche (liste puis anneau), carte prix collante à droite inchangée ; tablette et mobile → liste, anneau, puis carte prix.

- [ ] **Step 4 : Lancer les tests**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts tests/e2e/accueil.spec.ts --project=chromium-390 --project=chromium-768 --project=chromium-1440
```
Expected : PASS (« l’offre, la garantie… » garde ses 6 `li` et 990 000 FCFA).

- [ ] **Step 5 : Contrôle visuel puis commit**

Captures 390 / 768 / 1440 : l'anneau se fond dans `bg-deep-2`, la carte prix reste lisible et collante sur PC.
```bash
npm run lint
git add components/accueil/offres.tsx tests/e2e/visuels-3d.spec.ts
git commit -m "feat: anneau 360° en verre dans l’offre L’Envol 360°

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4 : Expertise en sombre + bandeau de plumes (A2)

**Files :**
- Modify : `components/accueil/expertise.tsx`
- Modify : `components/accueil/prestations.tsx:8-9` (constantes `BOUTON`, `INFOBULLE`)
- Create : `components/accueil/bandeau-plumes.tsx`
- Modify : `app/(accueil)/page.tsx` (après `<Expertise />`)
- Modify : `app/(accueil)/effets.css` (classe `.fondu-bandeau`)
- Modify : `tests/e2e/visuels-3d.spec.ts`

**Interfaces :**
- Consumes : `public/images/visuels/plumes.webp` (Task 1), `expectImageChargee` (Task 2).
- Produces : `export function BandeauPlumes(): JSX.Element` — `div[data-bandeau-plumes][aria-hidden="true"]`.

- [ ] **Step 1 : Ajouter les tests qui échouent**

Dans `tests/e2e/visuels-3d.spec.ts`, après le test « offre … » :
```ts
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
```

- [ ] **Step 2 : Vérifier qu'il échoue**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts -g "expertise" --project=chromium-390
```
Expected : FAIL (`#services` a encore `theme-clair`).

- [ ] **Step 3 : Passer Expertise en sombre**

Remplacer tout `components/accueil/expertise.tsx` par :
```tsx
import { POLES } from "@/lib/content/expertises";
import { cn } from "@/lib/utils";
import { Prestations } from "./prestations";
import { Plumes } from "./plumes";
import { CONTENEUR, SECTION, TitreSection } from "./titre-section";

/** Expertise sur fond sombre, cartes en « verre sombre » (Lot 4d) ; le bandeau des métiers reste le seul bloc clair. */
export function Expertise() {
  return (
    <section id="services" className={cn(SECTION, "relative isolate")} aria-labelledby="services-titre">
      <Plumes dessin planent className="absolute top-12 right-5 w-16 md:top-20 md:right-12 md:w-24" />
      <div className={CONTENEUR}>
        <TitreSection id="services-titre" label="Notre expertise" titre="Une agence 360°, un seul partenaire." accent="un seul partenaire."
          texte="De la stratégie à la mesure des résultats, nous couvrons l’intégralité de votre communication." />
        {/* Cartes compactes : 4 par ligne sur PC (3 lignes pour 11 pôles), 3 sur petit PC, 2 sur tablette. */}
        <div data-cascade className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{POLES.map(({ icone: Icone, titre, sousTitre, items }, i) => (
          // focus-within : la carte active passe au-dessus de ses voisines pour ne pas masquer l’infobulle.
          <article key={titre} className="carte-lumineuse relative min-w-0 rounded-2xl border border-white/10 bg-white/[0.04] p-5 hover:z-10 focus-within:z-10">
            <span aria-hidden className="absolute top-5 right-5 font-display text-xs font-semibold text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
            <span className={cn(
              "mb-4 grid size-10 place-items-center rounded-xl",
              i % 2 === 0 ? "bg-magenta/20 text-magenta-text-dark" : "bg-cyan/15 text-cyan",
            )}>
              <Icone aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <h3 className="pe-6 font-display text-base leading-snug font-semibold text-ink">{titre}</h3>
            {sousTitre && <p className="mt-0.5 text-xs font-medium text-cyan">{sousTitre}</p>}
            <Prestations items={items} />
          </article>
        ))}</div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4 : Adapter les prestations au fond sombre**

Dans `components/accueil/prestations.tsx`, remplacer les lignes 8 et 9 par :
```ts
const BOUTON = "flex min-h-11 w-full items-center gap-2.5 rounded-sm py-1.5 text-left text-base text-ink-muted pointer-fine:min-h-8 pointer-fine:py-1 pointer-fine:text-sm transition-colors before:size-1.5 before:shrink-0 before:rounded-full before:bg-cyan before:content-[''] hover:text-magenta-text-dark aria-expanded:text-magenta-text-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan";
const INFOBULLE = "theme-sombre absolute bottom-full left-0 z-20 mb-2 w-[min(100%,18rem)] rounded-xl border border-white/10 bg-raised px-4 py-3 text-sm leading-relaxed text-on-dark after:absolute after:top-full after:left-5 after:border-[6px] after:border-transparent after:border-t-raised after:content-['']";
```

- [ ] **Step 5 : CSS du bandeau**

À la fin de `app/(accueil)/effets.css` :
```css
/* Bandeau de plumes : fondu en haut et en bas, il se raccorde aux sections voisines. */
.fondu-bandeau { mask-image: linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent); }
```

- [ ] **Step 6 : Créer le bandeau**

`components/accueil/bandeau-plumes.tsx` :
```tsx
import Image from "next/image";
import plumes from "@/public/images/visuels/plumes.webp";

/** Respiration visuelle sous Expertise : trois plumes de verre en pleine largeur, en parallaxe. Purement décoratif. */
export function BandeauPlumes() {
  return (
    <div data-bandeau-plumes aria-hidden="true" data-allow-overflow className="relative h-52 overflow-clip md:h-64 lg:h-80">
      <div data-parallaxe="-12" className="fondu-bandeau absolute inset-x-0 -top-[10%] h-[120%]">
        <Image src={plumes} alt="" fill sizes="100vw" className="object-cover object-[50%_45%]" />
      </div>
    </div>
  );
}
```

- [ ] **Step 7 : L'insérer dans la page**

Dans `app/(accueil)/page.tsx`, ajouter l'import `import { BandeauPlumes } from "@/components/accueil/bandeau-plumes";` (avec les autres imports `@/components/accueil/...`) et placer `<BandeauPlumes />` juste après `<Expertise />`.

Rendus attendus : PC → bandeau ≈ 320 px ; tablette ≈ 256 px ; mobile ≈ 208 px, recadré sur les plumes.

- [ ] **Step 8 : Lancer les tests**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts tests/e2e/accueil.spec.ts --project=chromium-390 --project=chromium-768 --project=chromium-1440
```
Expected : PASS, y compris « les onze pôles présentent les prestations… » et le contrôle axe (contraste) de « s’affiche sans erreur ni débordement ».

- [ ] **Step 9 : Contrôle visuel puis commit**

Captures : cartes Expertise lisibles sur fond sombre, infobulle visible (cliquer « Audit de marque » avec le MCP Playwright à 1440), plumes centrées à 390.
```bash
npm run lint
git add components/accueil/expertise.tsx components/accueil/prestations.tsx components/accueil/bandeau-plumes.tsx "app/(accueil)/page.tsx" "app/(accueil)/effets.css" tests/e2e/visuels-3d.spec.ts
git commit -m "feat: Expertise en sombre et bandeau de plumes en verre

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5 : Appel final avec le colibri de verre (A1)

**Files :**
- Modify : `components/accueil/sections.tsx` (`AppelAudit`)
- Modify : `app/(accueil)/effets.css` (classe `.voile-cta`)
- Modify : `tests/e2e/visuels-3d.spec.ts`

**Interfaces :**
- Consumes : `public/images/visuels/colibri-verre.webp` (Task 1), `expectImageChargee` (Task 2).
- Produces : `div[data-fond-cta][aria-hidden="true"]` dans `section[aria-labelledby="appel-titre"]`.

- [ ] **Step 1 : Ajouter le test qui échoue**

```ts
  test("appel final : colibri de verre en fond, bouton vers l’audit", async ({ page }) => {
    await page.goto("/");
    const appel = page.locator("section[aria-labelledby='appel-titre']");
    await expectImageChargee(page, "[data-fond-cta] img");
    await expect(appel.locator("[data-fond-cta]")).toHaveAttribute("aria-hidden", "true");
    await expect(appel.locator("[data-fond-cta] img")).toHaveAttribute("alt", "");
    await expect(appel.getByRole("link", { name: "Recevoir mon audit gratuit" })).toHaveAttribute("href", "/audit-gratuit");
    await expect(appel.getByRole("link", { name: "Découvrir L’Envol 360°" })).toHaveAttribute("href", "#offre");
  });
```

- [ ] **Step 2 : Vérifier qu'il échoue**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts -g "appel final" --project=chromium-390
```
Expected : FAIL (pas de `[data-fond-cta]`).

- [ ] **Step 3 : CSS du voile**

À la fin de `app/(accueil)/effets.css` :
```css
/* Voile de lisibilité du CTA final : uni sur mobile et tablette, plus léger à droite sur PC (côté colibri). */
.voile-cta { background: color-mix(in srgb, var(--color-deep-2) 72%, transparent); }
@media (min-width: 1024px) {
  .voile-cta { background: linear-gradient(90deg, var(--color-deep-2) 30%, color-mix(in srgb, var(--color-deep-2) 55%, transparent) 55%, transparent 80%); }
}
```

- [ ] **Step 4 : Réécrire AppelAudit**

Dans `components/accueil/sections.tsx` :
- ajouter l'import `import Image from "next/image";` et `import colibriVerre from "@/public/images/visuels/colibri-verre.webp";` ;
- remplacer la fonction `AppelAudit` entière par :
```tsx
export function AppelAudit() {
  return (
    <section className="pb-20 md:pb-28" aria-labelledby="appel-titre">
      <div className={CONTENEUR}>
        <div data-apparition className="relative isolate overflow-clip rounded-3xl border border-line bg-deep-2 px-6 py-16 text-center md:px-12 md:py-24 lg:py-28 lg:text-left">
          <header className="mx-auto max-w-4xl lg:mx-0 lg:max-w-xl">
            <p className="text-label inline-flex items-center gap-2.5 text-white before:size-1.5 before:rounded-full before:bg-cyan before:content-['']">Audit gratuit</p>
            <h2 id="appel-titre" data-titre className="mt-5 font-display text-[clamp(2rem,4.8vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-white">
              Prêt à faire décoller votre marque ?
            </h2>
            <p className="text-body-lg mx-auto mt-6 max-w-2xl text-pretty text-white/90 lg:mx-0">Commencez par un audit gratuit de votre image. Nous identifions avec vous ce qui peut être amélioré et les premières actions à mettre en place.</p>
          </header>
          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
            <Link data-magnetique href="/audit-gratuit" className="btn-pill">
              <Zap aria-hidden className="size-4.5" strokeWidth={TRAIT} />Recevoir mon audit gratuit
            </Link>
            <a className={CONTOUR} href="#offre"><Rocket aria-hidden className="size-4.5" strokeWidth={TRAIT} />Découvrir L’Envol 360°</a>
          </div>
          <p className="mt-7 text-sm text-white/85">Sans engagement · Réponse {siteConfig.delaiReponse}</p>
          <div data-fond-cta aria-hidden="true" data-allow-overflow className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
            <div data-parallaxe="-6" className="absolute inset-x-0 -top-[6%] h-[112%]">
              <Image src={colibriVerre} alt="" fill sizes="(min-width: 1280px) 1216px, 100vw" className="object-cover object-[72%_50%]" />
            </div>
            <div className="voile-cta absolute inset-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
```
- si `Plumes` n'est plus utilisé dans le fichier (vérifier avec `grep -n "<Plumes" components/accueil/sections.tsx`), le retirer de l'import : `import { Lumieres } from "./plumes";`.

Rendus attendus : PC → texte et boutons à gauche, colibri visible à droite ; tablette → contenu centré, voile uni ; mobile → contenu centré, boutons empilés pleine largeur, colibri visible derrière le voile.

- [ ] **Step 5 : Lancer les tests**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts tests/e2e/accueil.spec.ts --project=chromium-390 --project=chromium-768 --project=chromium-1440
```
Expected : PASS, dont le contrôle de contraste axe (texte blanc sur le voile) et le clic « Recevoir mon audit gratuit » de `accueil.spec.ts`.

- [ ] **Step 6 : Contrôle visuel puis commit**

Captures : titre parfaitement lisible ; à 1440 le colibri n'est pas sous le texte.
```bash
npm run lint
git add components/accueil/sections.tsx "app/(accueil)/effets.css" tests/e2e/visuels-3d.spec.ts
git commit -m "feat: appel final avec le colibri de verre en fond

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6 : Petits accents (plumes de verre et sphères chrome)

**Files :**
- Create : `components/accueil/accents.tsx`
- Modify : `app/(accueil)/effets.css` (classe `.sphere-chrome`)
- Modify : `components/accueil/offres.tsx` (`Formules`)
- Modify : `components/accueil/portfolio.tsx` (section `#realisations`)
- Modify : `components/accueil/sections.tsx` (`Faq`)
- Modify : `tests/e2e/visuels-3d.spec.ts`

**Interfaces :**
- Consumes : `plume-1.webp`, `plume-2.webp` (Task 1), `.objet-flottant` (Task 2).
- Produces :
  ```ts
  export function AccentPlume(props: { numero: 1 | 2; className?: string; parallaxe?: number }): JSX.Element
  export function SphereChrome(props: { className?: string; parallaxe?: number }): JSX.Element
  ```
  Les deux rendent `div[data-accent][aria-hidden="true"]`, masqués sous 1280 px (`hidden xl:block`).

- [ ] **Step 1 : Ajouter le test qui échoue**

```ts
  test("accents décoratifs : masqués des lecteurs d’écran, visibles seulement sur grand écran", async ({ page }, testInfo) => {
    await page.goto("/");
    const accents = page.locator("[data-accent]");
    await expect(accents).toHaveCount(5);
    for (const accent of await accents.all()) await expect(accent).toHaveAttribute("aria-hidden", "true");
    const largeur = testInfo.project.use.viewport!.width;
    if (largeur >= 1280) await expect(accents.first()).toBeVisible();
    else await expect(accents.first()).toBeHidden();
  });
```

- [ ] **Step 2 : Vérifier qu'il échoue**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts -g "accents" --project=chromium-1440
```
Expected : FAIL (0 accent).

- [ ] **Step 3 : CSS de la sphère**

À la fin de `app/(accueil)/effets.css` :
```css
/* Petite sphère chrome (accent décoratif, aucune image) : reflet blanc, teinte magenta et cyan. */
.sphere-chrome {
  aspect-ratio: 1;
  border-radius: 9999px;
  background: radial-gradient(circle at 32% 28%, #fff 0 5%, color-mix(in srgb, var(--color-cyan) 55%, #fff) 16%, var(--color-magenta-dark) 52%, var(--color-deep-2) 82%);
  opacity: 0.85;
}
```

- [ ] **Step 4 : Créer les accents**

`components/accueil/accents.tsx` :
```tsx
import Image from "next/image";
import plume1 from "@/public/images/visuels/plume-1.webp";
import plume2 from "@/public/images/visuels/plume-2.webp";
import { cn } from "@/lib/utils";

const PLUMES = { 1: plume1, 2: plume2 } as const;
/** Accents réservés aux grands écrans, où il reste de la place hors du texte. Le parent doit être `relative isolate`. */
const ACCENT = "pointer-events-none absolute -z-10 hidden xl:block";

/** Plume de verre isolée qui flotte en marge d'une section. Décorative. */
export function AccentPlume({ numero, className, parallaxe = -40 }: { numero: 1 | 2; className?: string; parallaxe?: number }) {
  return (
    <div data-accent aria-hidden="true" data-allow-overflow data-parallaxe={parallaxe} className={cn(ACCENT, className)}>
      <div className="objet-flottant">
        <Image src={PLUMES[numero]} alt="" sizes="8rem" className="fondu-bords h-auto w-full" />
      </div>
    </div>
  );
}

/** Petite sphère chrome dessinée en CSS. Décorative. */
export function SphereChrome({ className, parallaxe = -60 }: { className?: string; parallaxe?: number }) {
  return (
    <div data-accent aria-hidden="true" data-allow-overflow data-parallaxe={parallaxe} className={cn(ACCENT, className)}>
      <div className="sphere-chrome w-full" />
    </div>
  );
}
```

- [ ] **Step 5 : Placer les 5 accents (dans les marges, jamais sous un texte)**

1. `components/accueil/offres.tsx`, importer `import { AccentPlume, SphereChrome } from "./accents";`. Dans `Formules`, juste avant `<Lumieres …/>` (dernier enfant de la section) :
```tsx
      <AccentPlume numero={1} className="top-[6%] right-[4%] w-28" />
      <SphereChrome className="top-[12%] left-[7%] w-12" />
```
2. `components/accueil/portfolio.tsx` : la section devient `className={SECTION + " relative isolate bg-deep-2"}` ; importer `import { SphereChrome } from "./accents";` et ajouter comme dernier enfant de la section :
```tsx
      <SphereChrome className="top-24 right-[8%] w-14" />
```
3. `components/accueil/sections.tsx`, importer `import { AccentPlume, SphereChrome } from "./accents";`. Dans `Faq`, la section devient `className={cn(SECTION, "relative isolate bg-deep-2")}` et ajouter comme dernier enfant de la section :
```tsx
      <AccentPlume numero={2} className="top-6 right-[3%] w-20" parallaxe={-30} />
      <SphereChrome className="bottom-16 left-[4%] w-10" />
```

- [ ] **Step 6 : Lancer les tests**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test tests/e2e/visuels-3d.spec.ts tests/e2e/accueil.spec.ts --project=chromium-1024 --project=chromium-1280 --project=chromium-1440 --project=chromium-1920
```
Expected : PASS, aucun défilement horizontal.

- [ ] **Step 7 : Contrôle visuel**

Captures 1280, 1440 et 1920 : chaque accent est dans une marge vide (aucun titre, texte ni bouton dessus ou dessous). Si un accent touche un texte, déplacer sa classe `top-…/left-…/right-…` vers la marge la plus proche et relancer le Step 6.

- [ ] **Step 8 : Commit**

```bash
npm run lint
git add components/accueil/accents.tsx components/accueil/offres.tsx components/accueil/portfolio.tsx components/accueil/sections.tsx "app/(accueil)/effets.css" tests/e2e/visuels-3d.spec.ts
git commit -m "feat: accents de plumes en verre et sphères chrome sur grand écran

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7 : Vérification complète, vitesse et TACHES.md

**Files :**
- Modify : `TACHES.md` (cocher le Lot 4d)
- Modify : `CLAUDE.md` section 14 (décision datée)

- [ ] **Step 1 : Build, lint, tests unitaires**

```bash
npm run build && npm run lint && npm run test
```
Expected : tout passe.

- [ ] **Step 2 : Playwright complet (7 largeurs + WebKit 390)**

```bash
PLAYWRIGHT_PORT=3190 npx playwright test
```
Expected : 100 % vert. En cas d'échec : skill `systematic-debugging`, corriger, relancer.

- [ ] **Step 3 : Lighthouse mobile**

```bash
npm run start -- -p 3190 &
npx lighthouse http://localhost:3190/ --form-factor=mobile --only-categories=performance,accessibility --quiet --chrome-flags="--headless" --output=json --output-path=./tests/screenshots/lighthouse-accueil.json
node -e "const r=require('./tests/screenshots/lighthouse-accueil.json');console.log('perf',r.categories.performance.score*100,'a11y',r.categories.accessibility.score*100,'CLS',r.audits['cumulative-layout-shift'].numericValue)"
```
(ou l'outil `lighthouse_audit` du MCP chrome-devtools). Arrêter ensuite le serveur lancé (par son identifiant de processus).
Expected : performance ≥ 90, CLS < 0,1. Si < 90 : vérifier dans le rapport le poids des images servies (≤ 150 Ko sur mobile) ; baisser `QUALITE` à 78 dans `scripts/preparer-visuels.ts`, relancer `npm run visuels`, rebuild, remesurer.

- [ ] **Step 4 : Contrôle visuel final**

Regarder les captures pleine page `tests/screenshots/accueil-*` à 390, 768 et 1440 : cohérence d'ensemble, aucun rectangle d'image visible, aucun texte recouvert, Expertise sombre, bandeau des métiers seul bloc clair.

- [ ] **Step 5 : Mettre à jour TACHES.md et CLAUDE.md**

Cocher les tâches 39 à 45 du Lot 4d avec le résultat réel, au format :
`- [x] 39. [Claude] … ✅ (2026-12-2X — build et lint OK · N/N tests unitaires · Playwright N/N · captures vérifiées)`.
Ajouter en section 14 de `CLAUDE.md` : `- **2026-12-20** — **Objets 3D en verre** sur l'accueil (Higgsfield, univers A) : ampoule-colibri (Problème → Solution), anneau 360° (Offre), bandeau de plumes sous Expertise, colibri de verre (CTA final), accents sur grand écran. Expertise passe en sombre ; le bandeau des métiers reste le seul bloc clair. Images fixes légèrement animées, aucune vidéo. Sources PNG dans design/higgsfield/ (non commitées) ; régénérer les WebP avec npm run visuels.`

- [ ] **Step 6 : Commit et rapport à Steph**

```bash
git add TACHES.md CLAUDE.md
git commit -m "docs: Lot 4d objets 3D terminé (tests, vitesse, captures)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```
Faire le rapport de fin de lot (CLAUDE.md section 3, Phase 4) et ouvrir les captures pour Steph (Start-Process). **Ne pas fusionner** avant son « OK » ; ensuite fusion dans `etape1/lot-1-fondations` (skill `finishing-a-development-branch`), après accord de la session f6.
