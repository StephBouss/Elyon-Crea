import { NextResponse } from "next/server";
import { uploadRequestSchema } from "@/lib/audit/schema";
import { hashIp, ipDepuisEnTetes, selIp } from "@/lib/audit/ip";
import { creerDepsEnvois } from "@/lib/audit/deps-fichiers";
import { preparerEnvois } from "@/lib/audit/envois";

/** Crée les URL signées d'envoi des fichiers joints (nombre, taille et format vérifiés avant, 10 URL/heure/IP). */
export async function POST(request: Request) {
  const parsed = uploadRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ erreur: parsed.error.issues[0]?.message ?? "Fichiers invalides." }, { status: 400 });
  }

  const ipHash = hashIp(ipDepuisEnTetes(request.headers), selIp());
  const resultat = await preparerEnvois(parsed.data.fichiers, ipHash, creerDepsEnvois());
  if (resultat.ok) return NextResponse.json({ uploadId: resultat.uploadId, uploads: resultat.uploads });
  if (resultat.code === "trop_de_demandes") {
    return NextResponse.json(
      { erreur: "Trop de fichiers envoyés en peu de temps. Réessayez dans une heure ou écrivez-nous sur WhatsApp." },
      { status: 429 },
    );
  }
  return NextResponse.json({ erreur: "Envoi des fichiers impossible pour le moment." }, { status: 500 });
}
