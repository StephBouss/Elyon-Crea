import { NextResponse } from "next/server";
import { auditSubmissionSchema } from "@/lib/audit/schema";
import { creerDepsAudit } from "@/lib/audit/deps";
import { hashIp, ipDepuisEnTetes, selIp } from "@/lib/audit/ip";
import { soumettreAudit } from "@/lib/audit/submit";

export async function POST(request: Request) {
  const parsed = auditSubmissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, erreur: "Certaines informations sont invalides.", champs: parsed.error.issues.map((i) => ({ champ: i.path.join("."), message: i.message })) },
      { status: 400 },
    );
  }
  // Piège à robots rempli : on répond « succès » sans rien enregistrer.
  if (parsed.data.website) return NextResponse.json({ ok: true, id: "ok" });

  const ipHash = hashIp(ipDepuisEnTetes(request.headers), selIp());
  const resultat = await soumettreAudit(parsed.data, ipHash, creerDepsAudit());
  if (resultat.ok) return NextResponse.json(resultat);
  return NextResponse.json(resultat, { status: resultat.code === "trop_de_demandes" ? 429 : 500 });
}
