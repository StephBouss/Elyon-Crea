import { NextResponse } from "next/server";
import { cheminFichier, uploadRequestSchema } from "@/lib/audit/schema";
import { hashIp, ipDepuisEnTetes, selIp } from "@/lib/audit/ip";
import { LIMITE_DEMANDES_PAR_HEURE } from "@/lib/audit/submit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const parsed = uploadRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ erreur: parsed.error.issues[0]?.message ?? "Fichiers invalides." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const ipHash = hashIp(ipDepuisEnTetes(request.headers), selIp());
  const { count } = await supabase
    .from("demandes_audit")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", new Date(Date.now() - 3_600_000).toISOString());
  if ((count ?? 0) >= LIMITE_DEMANDES_PAR_HEURE) {
    return NextResponse.json({ erreur: "Trop de demandes. Réessayez dans une heure ou écrivez-nous sur WhatsApp." }, { status: 429 });
  }

  const uploadId = crypto.randomUUID();
  const uploads: { path: string; token: string }[] = [];
  for (const [i, f] of parsed.data.fichiers.entries()) {
    const path = cheminFichier(uploadId, i, f.nom);
    const { data, error } = await supabase.storage.from("audit-fichiers").createSignedUploadUrl(path);
    if (error) {
      console.error("[audit] URL d'envoi impossible", error.message);
      return NextResponse.json({ erreur: "Envoi des fichiers impossible pour le moment." }, { status: 500 });
    }
    uploads.push({ path, token: data.token });
  }
  return NextResponse.json({ uploadId, uploads });
}
