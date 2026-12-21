import { render } from "@react-email/components";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { ConfirmationAudit } from "@/emails/confirmation-audit";
import { NotificationAudit } from "@/emails/notification-audit";
import type { DemandeEmail } from "@/lib/audit/submit";

/** Rendu HTML, sans les séparateurs <!-- --> que React insère entre texte et variables. */
const html = async (e: Parameters<typeof render>[0]) => (await render(e)).replaceAll("<!-- -->", "");

const demande: DemandeEmail = {
  id: "d1",
  nom: "Awa <b>Ndong</b>",
  email: "awa@exemple.ga",
  entreprise: "Boutique Awa",
  secteur: "Commerce & Distribution",
  telephone: "077123456",
  budget: "500k-2m",
  besoins: ["identite", "video"],
  formule: "envol-web",
  message: "Ligne 1\nLigne 2",
  liens: ["https://boutique-awa.ga"],
  fichiers: ["u/1-logo.png"],
  consentConfidentialite: true,
  consentMarketing: false,
  ipHash: "secret-hash",
  liensTelechargement: ["https://signe.supabase.co/1"],
};

describe("e-mail de confirmation", () => {
  it("remercie, annonce le délai et propose WhatsApp", async () => {
    const page = await html(createElement(ConfirmationAudit, {
      nom: "Awa", delai: "sous 24h ouvrables", whatsapp: "https://wa.me/24100000000?text=x",
    }));
    expect(page).toContain("Merci Awa");
    expect(page).toContain("sous 24h ouvrables");
    expect(page).toContain("https://wa.me/24100000000?text=x");
    expect(page).toContain("contact@elyoncrea.com");
    expect(page).toContain("Elyon Créa");
  });

  it("n’affiche pas de bouton WhatsApp sans numéro", async () => {
    const page = await html(createElement(ConfirmationAudit, { nom: "Awa", delai: "sous 24h ouvrables", whatsapp: null }));
    expect(page).not.toContain("Continuer sur WhatsApp");
  });
});

describe("e-mail de notification", () => {
  it("contient toute la demande, en libellés lisibles", async () => {
    const page = await html(createElement(NotificationAudit, { demande }));
    for (const texte of [
      "Boutique Awa", "awa@exemple.ga", "077123456", "Commerce &amp; Distribution",
      "500 000 – 2 000 000 FCFA", "Refondre mon identité visuelle", "Produire des vidéos / contenu",
      "https://boutique-awa.ga", "https://signe.supabase.co/1", "Référence : d1",
    ]) expect(page, texte).toContain(texte);
  });

  it("neutralise le HTML saisi par le visiteur et ne divulgue pas l’empreinte IP", async () => {
    const page = await html(createElement(NotificationAudit, { demande }));
    expect(page).not.toContain("<b>Ndong</b>");
    expect(page).toContain("&lt;b&gt;Ndong&lt;/b&gt;");
    expect(page).not.toContain("secret-hash");
  });

  it("indique où trouver les fichiers si les liens sont indisponibles", async () => {
    const page = await html(createElement(NotificationAudit, { demande: { ...demande, liensTelechargement: [] } }));
    expect(page).toContain("audit-fichiers");
  });
});

describe("e-mail de notification — formule choisie", () => {
  it("indique la formule choisie sur l’accueil", async () => {
    expect(await html(createElement(NotificationAudit, { demande }))).toContain("Formule choisie :</strong> Envol Web");
  });
  it("n’affiche rien quand aucune formule n’est choisie", async () => {
    expect(await html(createElement(NotificationAudit, { demande: { ...demande, formule: null } }))).not.toContain("Formule choisie");
  });
});
