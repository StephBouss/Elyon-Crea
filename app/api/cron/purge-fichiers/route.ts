import { NextResponse } from "next/server";
import { creerDepsPurge } from "@/lib/audit/deps-fichiers";
import { autorisationCronValide, purgerOrphelins } from "@/lib/audit/orphelins";

export const dynamic = "force-dynamic";

/**
 * Tâche planifiée (Vercel Cron, tous les jours à 3 h UTC, voir `vercel.json`) :
 * supprime les fichiers joints jamais rattachés à une demande d'audit après 24 h.
 * Vercel envoie `Authorization: Bearer <CRON_SECRET>` ; tout autre appel est refusé.
 */
export async function GET(request: Request) {
  if (!process.env.CRON_SECRET) console.error("[purge] CRON_SECRET absent : la purge des fichiers est désactivée.");
  if (!autorisationCronValide(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  }
  try {
    const resultat = await purgerOrphelins(creerDepsPurge());
    return NextResponse.json({ ok: true, ...resultat });
  } catch (e) {
    console.error("[purge] échec", e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
