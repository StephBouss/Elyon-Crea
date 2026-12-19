import { Entete } from "@/components/accueil/entete";
import { PiedDePage } from "@/components/accueil/pied-de-page";
import { SmoothScroll } from "@/components/site/motion/smooth-scroll";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import "./effets.css";

export default function AccueilLayout({ children }: { children: React.ReactNode }) {
  const whatsapp = buildWhatsAppLink(siteConfig.whatsappNumero, siteConfig.messageWhatsAppDefaut);
  return (
    <SmoothScroll>
      {/* Le Hero occupe le haut de l’accueil : l’en-tête y reste transparent. */}
      <Entete transparentEnHaut />
      {children}
      <PiedDePage whatsapp={whatsapp} />
      {whatsapp && <WhatsAppButton href={whatsapp} />}
    </SmoothScroll>
  );
}
