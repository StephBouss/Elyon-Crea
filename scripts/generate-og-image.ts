/**
 * Génère l'image d'aperçu des réseaux sociaux (1200 × 630) : fond aubergine de la charte,
 * logo blanc d'origine (jamais redessiné) et quelques points cyan, élément graphique de la charte.
 * Lancer : npm run og-image (à refaire si le logo change).
 */
import { readFileSync } from "node:fs";
import sharp from "sharp";

const L = 1200;
const H = 630;
const logo = readFileSync("public/images/logos/elyon-crea-logo-blanc.svg");

const points = [
  [96, 92, 7], [140, 120, 4], [1080, 520, 8], [1120, 480, 4], [1040, 560, 3], [170, 540, 5],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#16B9D2"/>`)
  .join("");

const fond = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}">
    <rect width="100%" height="100%" fill="#22131E"/>
    <rect x="0" y="${H - 10}" width="${L}" height="10" fill="#A3007A"/>
    ${points}
  </svg>`,
);

async function main() {
  const largeurLogo = 900;
  const logoPng = await sharp(logo, { density: 300 }).resize({ width: largeurLogo }).png().toBuffer();
  const { height = 0 } = await sharp(logoPng).metadata();
  await sharp(fond)
    .composite([{ input: logoPng, left: Math.round((L - largeurLogo) / 2), top: Math.round((H - height) / 2) }])
    .png()
    .toFile("app/opengraph-image.png");
  console.log("app/opengraph-image.png généré");
}

main();
