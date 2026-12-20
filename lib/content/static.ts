import type { Chiffre } from "./types";

export const REALISATION_PLACEHOLDER = "/images/domaines/branding.webp";

/** Année de création d'Elyon Créa : sert au calcul des années d'expérience. */
export const ANNEE_CREATION = 2018;

/**
 * Chiffres clés. Valeurs PROVISOIRES choisies à la demande de Steph (2026-12-19),
 * à remplacer par les vrais chiffres dès qu'il les fournit. Seules les années
 * d'expérience sont réelles (depuis 2018), calculées automatiquement.
 * null = « [À CONFIRMER] ».
 */
export const CHIFFRES: Chiffre[] = [
  { valeur: 120, prefixe: "+", suffixe: "", label: "Projets livrés" },
  { valeur: 70, prefixe: "+", suffixe: "", label: "Clients satisfaits" },
  { valeur: new Date().getFullYear() - ANNEE_CREATION, prefixe: "", suffixe: "", label: "Années d'expérience" },
  { valeur: 95, prefixe: "", suffixe: " %", label: "Taux de satisfaction" },
];
