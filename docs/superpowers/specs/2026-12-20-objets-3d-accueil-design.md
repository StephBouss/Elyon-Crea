# Objets 3D en verre sur l'accueil — conception

**Date** : 2026-12-20 · **Validé par** : Steph · **Statut** : en relecture

## 1. Objectif

Steph trouve l'accueil « trop plat et fade ». Diagnostic (captures 1440 px du 2026-12-19) :
presque aucune image hors constellation et captures de réalisations, toutes les sections suivent
le même schéma (sur-titre, titre, cartes sur fond aubergine), pas de matière ni de profondeur,
et le bloc clair Expertise paraît détaché.

Réponse retenue : **univers « objets 3D premium »** — colibri, plumes, anneau et objets de marque
en verre irisé et chrome, éclairés en magenta et cyan sur fond aubergine — générés avec Higgsfield,
intégrés comme images fixes légèrement animées. Le contenu (textes, prix, données Supabase) ne change pas.

## 2. Décisions (Steph, 2026-12-20)

1. Univers A (objets 3D) retenu, univers B (photos) et C (abstrait) écartés.
2. **Le Hero garde la constellation de particules**, sans changement.
3. **4 grands visuels**, environ une section sur deux, plus de petits accents.
4. **Images fixes animées, aucune vidéo.**
5. **Expertise passe en sombre** ; le bandeau des métiers reste le seul bloc clair.
6. Visuel de l'Offre : **O2** (anneau lumineux, objets de marque irisés, plumes).

## 3. Visuels

Sources PNG (non commitées, trop lourdes) : `design/higgsfield/essais/`.

| Clé | Fichier source | Format | Section | Composant |
|---|---|---|---|---|
| A3 | `A3-ampoule-colibri.png` | 4:5 | Problème → Solution | `ProblemeSolution` (`components/accueil/sections.tsx`) |
| O2 | `O2-anneau-360-plumes.png` | 4:5 | Offre L'Envol 360° | `ContenuOffre` (`components/accueil/offres.tsx`) |
| A2 | `A2-plumes-flottantes.png` | 16:9 | Bandeau sous Expertise | nouveau `BandeauPlumes` |
| A1 | `A1-colibri-verre.png` | 16:9 | CTA final | `AppelAudit` (`components/accueil/sections.tsx`) |

Identifiants Higgsfield (pour retrouver ou régénérer) : A1 `780e097e-84fc-4234-8211-674626449355`,
A2 `663e47d5-df69-48b9-936c-4c05dbfe57b5`, A3 `de7b4921-a119-439b-854f-6ad7a3512dd6`,
O2 `98f52c0f-0e22-4ed0-89cf-ab0c230c989b`.

**Accents** : 2 petites plumes recadrées depuis A2 (bords fondus par masque radial, le fond
de l'image étant déjà aubergine : pas de détourage ni de crédit supplémentaire) et des sphères
chrome dessinées en CSS (aucune image). Placés avec parcimonie
(Formules, Réalisations, FAQ), jamais sous un texte, `aria-hidden`.

## 4. Mise en page par section

| Section | PC (≥ 1024) | Tablette (768) | Mobile (360–390) |
|---|---|---|---|
| Problème → Solution | Colonne de gauche : texte du problème puis A3 dessous (la carte Solution reste à droite) | A3 sous le texte du problème, centré, largeur max 420 px | A3 sous le texte du problème, largeur max 300 px |
| Offre | Colonne de gauche : liste des 6 éléments puis O2 dessous ; carte prix inchangée à droite | O2 entre la liste et la carte prix | O2 entre la liste et la carte prix, largeur max 300 px |
| Expertise | Fond sombre, cartes « verre sombre » (fond blanc 4–6 %, bordure blanche 10 %, bordure magenta lumineuse au survol), 4 colonnes | 2 colonnes | 1 colonne |
| Bandeau plumes (nouveau, sous Expertise) | A2 pleine largeur, hauteur ≈ 320 px, parallaxe | idem, ≈ 260 px | recadré sur les plumes (`object-position`), ≈ 200 px |
| CTA final | A1 en fond, colibri à droite, titre et bouton dans la zone vide à gauche | idem, voile sombre plus fort à gauche | A1 en fond recadré sur le colibri, voile sombre renforcé pour la lisibilité, contenu centré |

Le bandeau des métiers (clair) reste tel quel. Aucun dégradé sur les boutons ni les textes ;
halos de lumière admis (charte V1).

## 5. Intégration technique

- **Fichiers** : versions optimisées dans `public/images/visuels/` (`ampoule-colibri`,
  `anneau-360`, `plumes`, `colibri-verre`, `plume-1`, `plume-2`). Le PNG source est redimensionné
  (max 1600 px de large) avant d'être placé dans `public/`.
- **Affichage** : `next/image` (AVIF/WebP automatiques), attribut `sizes` adapté à chaque
  mise en page, ratio fixé (`width`/`height`) → pas de saut de page (CLS < 0,1).
  Chargement différé (`loading="lazy"`), aucun visuel n'est au-dessus de la ligne de flottaison.
  Poids visé : ≤ 150 Ko par image servie sur mobile.
- **Fondu dans le fond** : `mask-image` radial (bords transparents) pour qu'aucun rectangle
  ne soit visible sur le fond aubergine. Les fonds des images sont proches de `#170C14`.
- **Composant unique `ObjetFlottant`** (`components/accueil/objet-flottant.tsx`, composant serveur ;
  les mouvements sont posés par `AnimationsAccueil` via des attributs `data-*`, comme le reste de l'accueil) :
  - props : `image` (import statique, dimensions incluses), `alt` (vide si décoratif), `sizes`, `className`,
    `parallaxe`, `inclinaison` (booléen, défaut vrai) ;
  - flottement : animation CSS `transform: translateY` de ± 8 px, 6 s, en boucle ;
  - parallaxe : GSAP ScrollTrigger, `yPercent` léger (± 8 %) ;
  - inclinaison vers la souris : seulement si `(hover: hover) and (pointer: fine)`,
    `rotateX/rotateY` ≤ 6°, revient à 0 quand la souris sort ;
  - uniquement `transform` et `opacity` ;
  - `prefers-reduced-motion: reduce` → tout est figé.
- **Accessibilité** : A3 et O2 ont un `alt` descriptif court en français ; A1 (fond du CTA),
  A2 et les accents sont décoratifs (`alt=""`, `aria-hidden`). Contraste des textes sur A1 vérifié (AA).
- Aucune vidéo, aucun WebGL, aucune nouvelle dépendance.

## 6. Tests et définition de « terminé »

- `npm run build`, `npm run lint`, `npm run test` sans erreur.
- Playwright `tests/e2e/accueil.spec.ts` aux 7 largeurs + WebKit 390 : aucun débordement,
  aucune violation axe grave, captures pleine page.
- Nouveau contrôle : les 4 visuels sont présents et chargés (`naturalWidth > 0`) une fois la
  section atteinte, et l'animation est absente avec `reducedMotion: 'reduce'`.
- Lighthouse mobile ≥ 90 en performance (valeur actuelle 91–93 à préserver).
- Captures 390 / 768 / 1440 regardées par Claude avant de les montrer à Steph.

## 7. Hors périmètre

- Hero (constellation) : inchangé.
- Autres pages (`/audit-gratuit`, `/realisations`, etc.) : plus tard, si Steph le souhaite.
- Textes, prix, FAQ et données Supabase : inchangés.

## 8. Organisation

Une autre session (site-web-ec-f6) modifie actuellement l'accueil (`sections.tsx`,
`portfolio.tsx`, `lib/content/static.ts`, tests e2e). Avant toute modification de code :
se coordonner avec elle (SendMessage) et travailler sur une base à jour, dans un worktree séparé,
pour ne pas écraser son travail.
