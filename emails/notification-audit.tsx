import { Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";
import { formuleDepuisParam, libelleBesoin, libelleBudget, nomFormule } from "@/lib/audit/schema";
import type { DemandeEmail } from "@/lib/audit/submit";

// E-mail interne, lu dans une messagerie claire : fond blanc, titres Orchidée (contraste suffisant sur blanc).
const ORCHIDEE = "#A10684";
const ENCRE = "#281B2A";
const GRIS = "#6E6E6E";
const BORDURE = "#EEDCE9";

const ligne = (label: string, valeur: string) => (
  <Text style={{ margin: "0 0 8px", fontSize: 15, lineHeight: "22px", color: ENCRE }}>
    <strong>{label} :</strong> {valeur}
  </Text>
);

export function NotificationAudit({ demande: d }: { demande: DemandeEmail }) {
  const formule = formuleDepuisParam(d.formule);
  return (
    <Html lang="fr">
      <Head />
      <Preview>Nouvelle demande d’audit — {d.entreprise}</Preview>
      <Body style={{ backgroundColor: "#FCF8FB", fontFamily: "Arial, sans-serif", padding: "24px 0" }}>
        <Container style={{ backgroundColor: "#ffffff", borderRadius: 12, padding: 28, maxWidth: 600, border: `1px solid ${BORDURE}` }}>
          <Heading as="h1" style={{ fontSize: 22, color: ORCHIDEE, margin: "0 0 16px" }}>Nouvelle demande d’audit gratuit</Heading>
          {ligne("Nom", d.nom)}
          {ligne("Entreprise", d.entreprise)}
          {ligne("E-mail", d.email)}
          {ligne("Téléphone", d.telephone)}
          {ligne("Secteur", d.secteur)}
          {ligne("Budget annuel", libelleBudget(d.budget))}
          {ligne("Besoins", d.besoins.map(libelleBesoin).join(" · "))}
          {formule && ligne("Formule choisie", nomFormule(formule))}
          {ligne("Accepte les conseils par e-mail", d.consentMarketing ? "Oui" : "Non")}
          {d.message && (
            <Section style={{ margin: "16px 0" }}>
              <Text style={{ margin: "0 0 4px", fontWeight: 700, color: ENCRE }}>Message</Text>
              <Text style={{ margin: 0, whiteSpace: "pre-wrap", color: ENCRE }}>{d.message}</Text>
            </Section>
          )}
          {d.liens.length > 0 && (
            <Section>
              <Text style={{ margin: "12px 0 4px", fontWeight: 700, color: ENCRE }}>Liens</Text>
              {d.liens.map((l) => (
                <Text key={l} style={{ margin: "0 0 4px" }}><Link href={l} style={{ color: ORCHIDEE }}>{l}</Link></Text>
              ))}
            </Section>
          )}
          {d.fichiers.length > 0 && (
            <Section>
              <Text style={{ margin: "12px 0 4px", fontWeight: 700, color: ENCRE }}>
                Fichiers joints ({d.fichiers.length}) — liens valables 7 jours
              </Text>
              {d.liensTelechargement.length > 0
                ? d.liensTelechargement.map((l, i) => (
                  <Text key={l} style={{ margin: "0 0 4px" }}>
                    <Link href={l} style={{ color: ORCHIDEE }}>Télécharger le fichier {i + 1}</Link>
                  </Text>
                ))
                : <Text style={{ color: ENCRE }}>Liens indisponibles : fichiers consultables dans Supabase (Storage → audit-fichiers).</Text>}
            </Section>
          )}
          <Hr style={{ borderColor: BORDURE, margin: "20px 0" }} />
          <Text style={{ fontSize: 12, color: GRIS, margin: 0 }}>Référence : {d.id}</Text>
        </Container>
      </Body>
    </Html>
  );
}
