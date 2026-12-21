# Tâches — Site Elyon Créa

Légende : `[Claude]` = Claude le fait · `[Steph]` = tu le fais (étapes détaillées données au moment venu).
Une tâche est cochée seulement quand build, lint, tests et tests Playwright passent et que les captures ont été vérifiées.

**Direction de l’accueil mise à jour en décembre 2026.** Le Hero conserve sa constellation et sa charte. L’en-tête, les sections suivantes et le pied de page suivent l’export `design/banani/screens/ElyonLanding_copy1_copy1.jsx`. Les anciens choix visuels des lots 3 et 4 ci-dessous décrivent l’historique du projet.

## Phase 1 — Cadrage ✅
- [x] 1. [Steph] Répondre aux 7 décisions de cadrage ✅ (2026-11-21)
- [x] 2. [Claude] Document de conception de l'étape 1 ✅ (docs/superpowers/specs/)

## Phase 2 — Maquette ✅
- [x] 3. [Steph] Sélectionner les maquettes dans Banani ✅
- [x] 4. [Claude] Exporter et analyser les maquettes ✅ (design/banani/)
- [x] 4b. [Steph] Nouvelle direction artistique premium : style de référence, charte du logo, constellation colibri / cerveau / ampoule ✅ (2026-11-21 — `design/style-guide-premium.md`, spec §4.0)

## Étape 1 · Lot 1 — Fondations
- [x] 5. [Claude] Créer le projet Next.js, les couleurs et cette liste (plan : tâche 1) ✅ (build et lint OK · page temporaire vérifiée)
- [x] 6. [Claude] Tests de calcul : montants FCFA et lien WhatsApp (tâche 2) ✅ (9/9 tests unitaires)
- [x] 7. [Claude] Tester la page sur 7 largeurs et sur iPhone simulé (tâche 3) ✅ (build et lint OK · Playwright 16/16 · 16 captures vérifiées)

## Étape 1 · Lot 2 — Base de données et e-mails
- [x] 8. [Steph] Créer le projet Supabase (tâche 4) ✅ (paramètres locaux renseignés · connexion vérifiée)
- [x] 9. [Claude] Créer les tables, la sécurité et le contenu de départ (tâche 5) ✅ (6 tables protégées · stockage vérifié · migrations synchronisées · build et lint OK · Playwright 16/16 · captures vérifiées)
- [x] 10. [Claude] Lire le contenu depuis Supabase (tâche 6) ✅ (lecture réelle vérifiée · 23/23 tests unitaires · build et lint OK · Playwright 16/16 · captures vérifiées)
- [x] 11. [Steph] Créer le compte Resend (tâche 7) ✅ (clé valide, limitée à l'envoi · envoi de test accepté par Resend)
      → Étapes : 1) ouvrir resend.com et créer le compte avec contact@elyoncrea.com ; 2) API Keys → Create API Key ; 3) nom elyon-crea-site, permission Sending access ; 4) coller la clé après RESEND_API_KEY= dans .env.local, puis enregistrer ; 5) répondre « Resend c'est fait ».
      → Adresse de test et sel anti-spam préparés localement.

## Étape 1 · Lot 3 — Cadre du site (nouveau design premium)
- [x] 12. [Claude] Couleurs de la charte, polices Manrope + Inter, outils d'animation et logos définitifs (tâche 8) ✅ (build et lint OK · 23/23 tests unitaires · Playwright 16/16 · captures vérifiées)
- [x] 13. [Claude] En-tête transparent + menu plein écran (tâche 9) ✅ (build et lint OK · 31/31 tests unitaires · Playwright 40/40 · captures vérifiées)
- [x] 14. [Claude] Pied de page au nom géant + bouton WhatsApp (tâche 10) ✅ (build et lint OK · 32/32 tests unitaires · Playwright 56/56 · captures vérifiées)

## Étape 1 · Lot 4a — Landing : la constellation
- [x] 15. [Claude] Formes de la constellation : colibri, cerveau, ampoule (tâche 11) ✅ (build et lint OK · 62/62 tests unitaires · Playwright 88/88 · captures vérifiées)
- [x] 16. [Claude] Moteur de particules (tâche 12) ✅ (build et lint OK · 62/62 tests unitaires · Playwright 88/88 · captures vérifiées · 61 images/s sur mobile lent simulé)
- [x] 17. [Claude] Hero plein écran avec les 4 messages (tâche 13) ✅ (build et lint OK · 62/62 tests unitaires · Playwright 88/88 · captures vérifiées)

## Étape 1 · Lot 4b — Landing : le message
- [x] 18. [Claude] Chiffres clés géants (tâche 14) ✅ (build et lint OK · 67/67 tests unitaires · Playwright 96/96 · captures vérifiées)
- [x] 19. [Claude] Problème → Solution (tâche 15) ✅ (build et lint OK · 67/67 tests unitaires · Playwright 104/104 · captures vérifiées)
- [x] 20. [Claude] Ce que contient l'offre + places en temps réel (tâche 16) ✅ (2026-12-19 — build et lint OK · 109/109 tests unitaires · Playwright 184/184 · captures vérifiées) — le site lit bien « 4 places disponibles sur 5 » dans Supabase
      → Le suivi en temps réel se branche seulement quand le visiteur approche de la carte (vitesse mobile). Si la lecture échoue, le site invite à demander les disponibilités.

## Étape 1 · Lot 4c — Landing : l'offre et la fin
- [x] 21. [Claude] 11 cartes d’expertise Banani avec détail des prestations au survol, au toucher et au clavier (tâche 17). Vérifié le 19 décembre 2026 sur les huit configurations Playwright.
- [x] 22. [Claude] Formules (tâche 18) ✅ (2026-12-19 — build et lint OK · 109/109 tests unitaires · Playwright 184/184 · captures vérifiées) — Envol 360° à 500 000 FCFA lue dans Supabase ; Découverte et Signature restent masquées
- [x] 23. [Claude] Galerie de réalisations ✅ (2026-12-19 · 4 sites clients publiés avec capture et lien « Voir le site » : NCE SARL, ADB Immo, Iwadu Cash, AF2G · colonne `lien` ajoutée dans Supabase)
- [x] 24. [Claude] Garantie + FAQ ✅ (2026-12-19 · les 5 questions publiées, question 4 alignée sur la Garantie · Playwright 7 tailles)
- [x] 25. [Claude] Appel final + Google + vitesse mobile ≥ 90 (tâche 21) ✅ (2026-12-19 — build et lint OK · 109/109 tests unitaires · Playwright 184/184 · captures vérifiées) — plan du site, robots, fiche agence Google, image d’aperçu ; Lighthouse mobile accueil 91–93 (accessibilité, bonnes pratiques, référencement 100), audit gratuit 98

## Étape 1 · Lot 4d — Objets 3D en verre (plan `docs/superpowers/plans/2026-12-20-objets-3d-accueil.md`)
- [x] 39. [Claude] Préparer les visuels (images optimisées + 2 plumes recadrées) ✅ (2026-12-21 — regroupé avec le site actuel · captures vérifiées)
- [x] 40. [Claude] Ampoule-colibri flottante dans « Problème → Solution » ✅ (2026-12-21 — regroupé avec le site actuel · captures vérifiées)
- [x] 41. [Claude] Anneau 360° dans l'offre L'Envol 360° ✅ (2026-12-21 — regroupé avec le site actuel · captures vérifiées)
- [x] 42. [Claude] Expertise en sombre + bandeau de plumes ✅ (2026-12-21 — regroupé avec le site actuel · captures vérifiées)
- [x] 43. [Claude] Appel final avec le colibri de verre ✅ (2026-12-21 — regroupé avec le site actuel · captures vérifiées)
- [x] 44. [Claude] Petits accents (plumes, sphères) sur grand écran ✅ (2026-12-21 — regroupé avec le site actuel · captures vérifiées)
- [ ] 45. [Claude] Vérification complète (Playwright 7 tailles, vitesse mobile ≥ 90, captures)
- [ ] 46. [Steph] Regarder l'accueil et valider (ou demander des retouches)

## Étape 1 · Lot 5 — Audit gratuit
- [x] 26. [Claude] Règles du formulaire (tâche 22) ✅ (2026-11-23 — build et lint OK · 108/108 tests unitaires · Playwright 144/144 · captures vérifiées)
- [x] 27. [Claude] Anti-spam, enregistrement, e-mails (tâche 23) ✅ (2026-11-23 — build et lint OK · 108/108 tests unitaires · Playwright 144/144 · captures vérifiées)
- [x] 28. [Claude] E-mails et routes serveur (tâche 24) ✅ (2026-11-23 — build et lint OK · 108/108 tests unitaires · Playwright 144/144 · captures vérifiées)
- [x] 29. [Claude] Page Audit gratuit (tâche 25) ✅ (2026-11-23 — build et lint OK · 108/108 tests unitaires · Playwright 144/144 · captures vérifiées)

## Étape 1 · Lot 6 — Autres pages
- [x] 30. [Claude] Page Réalisations (tâche 26) ✅ (2026-12-21 — build et lint OK · 115/115 tests unitaires · Playwright 172 réussis, 4 ignorés, 8/8 formats · captures vérifiées)
- [x] 31. [Claude] Mentions légales (tâche 27) ✅ (build OK · Playwright 8/8 tailles · captures vérifiées)
- [ ] 32. [Claude] Connexion + back-office protégé (tâche 28)
- [ ] 33. [Steph] Activer Google, Microsoft et ton compte admin (tâche 29)

## Étape 1 · Lot 7 — Mise en ligne
- [ ] 34. [Steph] Envoyer le vrai contenu (chiffres, réalisations, mentions légales, images…) (tâche 30)
- [ ] 35. [Claude] Intégrer le vrai contenu (tâche 31)
- [ ] 36. [Steph] Créer le projet Vercel (tâche 32)
- [ ] 37. [Steph] Relier elyoncrea.com et les e-mails (tâche 33)
- [ ] 38. [Claude] Vérifier le site en ligne (tâche 34)
