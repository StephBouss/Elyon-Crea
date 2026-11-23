"use client";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { AuditFormValues } from "./schema";

const MESSAGE_GENERIQUE = "L'envoi a échoué. Réessayez dans un instant ou écrivez-nous directement sur WhatsApp.";

export async function envoyerDemandeAudit(
  values: AuditFormValues,
  fichiers: File[],
): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    let uploadId: string | null = null;
    let chemins: string[] = [];

    if (fichiers.length > 0) {
      const res = await fetch("/api/audit/upload-urls", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fichiers: fichiers.map((f) => ({ nom: f.name, taille: f.size, type: f.type })) }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, message: json.erreur ?? MESSAGE_GENERIQUE };

      const supabase = createSupabaseBrowserClient();
      const envois = await Promise.all(
        (json.uploads as { path: string; token: string }[]).map((u, i) =>
          supabase.storage.from("audit-fichiers").uploadToSignedUrl(u.path, u.token, fichiers[i], { contentType: fichiers[i].type }),
        ),
      );
      if (envois.some((e) => e.error)) return { ok: false, message: "Un fichier n'a pas pu être envoyé. Vérifiez sa taille (10 Mo max) et réessayez." };
      uploadId = json.uploadId;
      chemins = json.uploads.map((u: { path: string }) => u.path);
    }

    const res = await fetch("/api/audit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...values, uploadId, fichiers: chemins }),
    });
    if (res.status === 429) return { ok: false, message: "Vous avez déjà envoyé plusieurs demandes. Réessayez dans une heure ou écrivez-nous sur WhatsApp." };
    if (!res.ok) return { ok: false, message: MESSAGE_GENERIQUE };
    return { ok: true };
  } catch {
    return { ok: false, message: MESSAGE_GENERIQUE };
  }
}
