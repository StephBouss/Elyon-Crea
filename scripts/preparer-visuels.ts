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
  { cible: "plume-2.webp", zone: { left: 1470, top: 438, width: 716, height: 745 } },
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
