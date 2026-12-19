/** Génère public/constellation/formes.json (positions des particules) : `npm run constellation`. */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { echantillonner, mulberry32, type Pixels } from "../lib/constellation/sample";

const N = 2000;
const LOGO = "public/images/logos/elyon-crea-logo.svg";
/** Cadre serré autour du colibri, dans le repère du logo (le colibri occupe x 40→653, y 177→586). */
const CADRE_COLIBRI = { x: 30, y: 167, largeur: 633, hauteur: 429 };

/**
 * Teintes de la charte, thème sombre (fond aubergine) :
 * 0 magenta #D33AA6 · 1 cyan Plume #16B9D2 · 2 rose poudré #F6E3F0 · 3 texte magenta #E86BC4 · 4 blanc.
 */
const PALETTE_HEX = ["#D33AA6", "#16B9D2", "#F6E3F0", "#E86BC4", "#FFFFFF"];
/** Teinte d’origine, dans le logo, des couleurs éclaircies pour rester visibles sur l’aubergine. */
const REPERES: Record<string, string> = { "#D33AA6": "#A3007A" };
const PALETTE = PALETTE_HEX.map(
  (hex) => [1, 3, 5].map((i) => parseInt((REPERES[hex] ?? hex).slice(i, i + 2), 16)) as [number, number, number],
);
const MAGENTA = 0;
const CYAN = 1;
const ROSE = 2;
const MAGENTA_CLAIR = 3;
const BLANC = 4;

async function pixelsDepuis(entree: Buffer, taille = 480): Promise<Pixels> {
  const { data, info } = await sharp(entree, { density: 144 })
    .resize(taille, taille, { fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { largeur: info.width, hauteur: info.height, rgba: data };
}

/** Le colibri est lu dans le fichier du logo : s’il change, relancer `npm run constellation` suffit. */
async function colibriDuLogo(): Promise<Pixels> {
  const svg = await readFile(LOGO, "utf8");
  // L’emblème est le premier groupe (corps magenta + 3 plumes cyan) ; le nom « Elyon Crea » commence juste après.
  const debut = svg.indexOf('<g transform="translate(20.9,82.6) scale(0.84)"');
  const fin = svg.indexOf('<path fill="#22131E" fill-rule="evenodd"', debut);
  const embleme = debut >= 0 && fin > debut ? svg.slice(debut, fin) : "";
  if (!/<\/g>\s*$/.test(embleme) || !embleme.includes("#A3007A") || !embleme.includes("#16B9D2")) {
    throw new Error(`Emblème introuvable dans ${LOGO}`);
  }
  const { x, y, largeur, hauteur } = CADRE_COLIBRI;
  return pixelsDepuis(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${largeur} ${hauteur}" width="${largeur * 2}" height="${hauteur * 2}">${embleme}</svg>`,
    ),
    880,
  );
}

/** Corps magenta du logo, nuancé de quelques particules plus claires pour vibrer sur l’aubergine. */
function nuancerLeCorps(points: Float32Array, alea: () => number) {
  for (let i = 2; i < points.length; i += 3) {
    if (points[i] === MAGENTA && alea() < 0.3) points[i] = MAGENTA_CLAIR;
  }
}

/** Magenta à gauche → cyan à droite, avec quelques touches claires. */
function colorierParPosition(points: Float32Array, alea: () => number) {
  for (let i = 0; i < points.length; i += 3) {
    const t = (points[i] + 1) / 2;
    const r = alea();
    points[i + 2] = r < 0.05 ? BLANC : r < 0.11 ? ROSE : r < 0.19 ? MAGENTA_CLAIR : alea() < t ? CYAN : MAGENTA;
  }
}

const arrondir = (valeurs: Float32Array) => Array.from(valeurs, (v) => Math.round(v * 1000) / 1000);

async function main() {
  const alea = mulberry32(2026);
  const colibri = echantillonner(await colibriDuLogo(), N, alea, PALETTE);
  nuancerLeCorps(colibri, alea);
  const cerveau = echantillonner(await pixelsDepuis(await readFile("design/constellation/cerveau.svg")), N, alea);
  colorierParPosition(cerveau, alea);
  const ampoule = echantillonner(await pixelsDepuis(await readFile("design/constellation/ampoule.svg")), N, alea);
  colorierParPosition(ampoule, alea);

  await mkdir("public/constellation", { recursive: true });
  const json = JSON.stringify({
    n: N,
    palette: PALETTE_HEX,
    // Les particules d’ambiance emploient magenta, cyan, rose poudré et magenta clair (pas de blanc).
    teintesAmbiance: 4,
    formes: { colibri: arrondir(colibri), cerveau: arrondir(cerveau), ampoule: arrondir(ampoule) },
  });
  await writeFile("public/constellation/formes.json", json);
  console.log(`✓ public/constellation/formes.json (${Math.round(json.length / 1024)} Ko)`);
}

void main();
