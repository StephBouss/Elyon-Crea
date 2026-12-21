import "server-only";
import { Resend } from "resend";
import { ConfirmationAudit } from "@/emails/confirmation-audit";
import { NotificationAudit } from "@/emails/notification-audit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { insererAvecRepliFormule } from "./schema-absent";
import type { AuditDeps } from "./submit";

const SEPT_JOURS = 60 * 60 * 24 * 7;

export function creerDepsAudit(): AuditDeps {
  const supabase = createSupabaseAdminClient();
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM ?? `Elyon Créa <${siteConfig.email}>`;
  const equipe = process.env.AUDIT_NOTIFICATION_TO ?? siteConfig.email;

  return {
    maintenant: () => new Date(),

    async compterDemandesRecentes(ipHash, depuis) {
      const { count, error } = await supabase
        .from("demandes_audit")
        .select("id", { count: "exact", head: true })
        .eq("ip_hash", ipHash)
        .gte("created_at", depuis.toISOString());
      if (error) throw new Error(error.message);
      return count ?? 0;
    },

    async enregistrer(d) {
      const ligne = {
        nom: d.nom, email: d.email, entreprise: d.entreprise, secteur: d.secteur, telephone: d.telephone,
        budget: d.budget, besoins: d.besoins, message: d.message, liens: d.liens, fichiers: d.fichiers,
        consent_confidentialite: d.consentConfidentialite, consent_marketing: d.consentMarketing, ip_hash: d.ipHash,
        // Colonne envoyée seulement si une formule est choisie ; si elle n'existe pas encore (migration
        // 20261221000002_audit_formule.sql non appliquée), on réessaie sans elle.
        ...(d.formule ? { formule: d.formule } : {}),
      };
      const { data, error } = await insererAvecRepliFormule(ligne, (l) =>
        supabase.from("demandes_audit").insert(l).select("id").single(),
      );
      if (error) throw new Error(error.message);
      return data;
    },

    async liensFichiers(chemins) {
      const { data, error } = await supabase.storage.from("audit-fichiers").createSignedUrls(chemins, SEPT_JOURS);
      if (error) throw new Error(error.message);
      return data.flatMap((f) => (f.signedUrl ? [f.signedUrl] : []));
    },

    async envoyerNotification(d) {
      const { error } = await resend.emails.send({
        from, to: equipe, replyTo: d.email,
        subject: `Nouvelle demande d'audit — ${d.entreprise}`,
        react: NotificationAudit({ demande: d }),
      });
      if (error) throw new Error(error.message);
    },

    async envoyerConfirmation(d) {
      const whatsapp = buildWhatsAppLink(
        siteConfig.whatsappNumero,
        `Bonjour Elyon Créa, je viens de demander un audit gratuit pour ${d.entreprise}.`,
      );
      const { error } = await resend.emails.send({
        from, to: d.email, replyTo: equipe,
        subject: "Votre demande d'audit gratuit — Elyon Créa",
        react: ConfirmationAudit({ nom: d.nom, delai: siteConfig.delaiReponse, whatsapp }),
      });
      if (error) throw new Error(error.message);
    },

    async noterEnvois(id, s) {
      const { error } = await supabase
        .from("demandes_audit")
        .update({ email_notification_ok: s.notification, email_confirmation_ok: s.confirmation })
        .eq("id", id);
      if (error) throw new Error(error.message);
    },
  };
}
