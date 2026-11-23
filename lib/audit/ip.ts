import { createHash } from "node:crypto";

/** IP anonymisée (on ne stocke jamais l'adresse en clair). */
export function hashIp(ip: string, sel: string): string {
  return createHash("sha256").update(`${sel}:${ip}`).digest("hex");
}

/** Une adresse IPv4 ou IPv6 tient en 45 caractères ; au-delà, l'en-tête est ignoré. */
const plausible = (valeur: string | undefined) => {
  const v = valeur?.trim();
  return v && v.length <= 45 ? v : undefined;
};

export function ipDepuisEnTetes(headers: Headers): string {
  return (
    plausible(headers.get("x-forwarded-for")?.split(",")[0]) ??
    plausible(headers.get("x-real-ip") ?? undefined) ??
    "inconnue"
  );
}

/** Sel secret d'anonymisation. Sans lui, une empreinte d'IPv4 se retrouve en quelques secondes. */
export function selIp(): string {
  const sel = process.env.IP_HASH_SALT ?? "";
  if (sel.length < 16) console.error("[audit] IP_HASH_SALT absent ou trop court : les adresses IP sont mal anonymisées.");
  return sel;
}
