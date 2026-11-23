import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";

// Les e-mails n'acceptent pas les variables CSS : couleurs de la charte écrites en clair, ici uniquement.
const NOIR = "#000000";
const BLANC_ROSE = "#FCF8FB";
const GRIS = "#bdbdbd";
const GRIS_FONCE = "#9a9a9a";
const CYAN = "#38BFCB";
const ORCHIDEE = "#A10684";
const POLICE = "Manrope, 'Helvetica Neue', Arial, sans-serif";

type Props = { nom: string; delai: string; whatsapp: string | null };

export function ConfirmationAudit({ nom, delai, whatsapp }: Props) {
  return (
    <Html lang="fr">
      <Head />
      <Preview>Nous avons bien reçu votre demande d’audit gratuit.</Preview>
      <Body style={{ backgroundColor: NOIR, fontFamily: POLICE, margin: 0, padding: "32px 0" }}>
        <Container style={{ backgroundColor: NOIR, padding: "8px 24px", maxWidth: 560 }}>
          <Text style={{ color: CYAN, fontSize: 13, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", margin: 0 }}>
            Audit gratuit
          </Text>
          <Heading as="h1" style={{ color: BLANC_ROSE, fontSize: 32, fontWeight: 400, letterSpacing: -1, lineHeight: "38px", margin: "16px 0 20px" }}>
            Merci {nom} !
          </Heading>
          <Text style={{ color: GRIS, fontSize: 17, lineHeight: "26px", margin: 0 }}>
            Votre demande d’audit gratuit est bien reçue. L’équipe Elyon Créa l’étudie et vous répond {delai}.
          </Text>
          {whatsapp && (
            <Section style={{ margin: "32px 0 8px" }}>
              <Button
                href={whatsapp}
                style={{
                  backgroundColor: ORCHIDEE, color: "#ffffff", borderRadius: 999, padding: "15px 26px",
                  fontSize: 14, fontWeight: 600, letterSpacing: 0.4, textTransform: "uppercase",
                }}
              >
                Continuer sur WhatsApp
              </Button>
            </Section>
          )}
          <Hr style={{ borderColor: "#2e2430", margin: "32px 0 20px" }} />
          <Text style={{ color: GRIS_FONCE, fontSize: 13, lineHeight: "20px", margin: 0 }}>
            Elyon Créa · Agence de communication 360° · Libreville, Gabon · contact@elyoncrea.com
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
