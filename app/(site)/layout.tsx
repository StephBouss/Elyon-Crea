import { Entete } from "@/components/accueil/entete";
import { PiedDePage } from "@/components/accueil/pied-de-page";
import { SmoothScroll } from "@/components/site/motion/smooth-scroll";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const whatsAppHref = buildWhatsAppLink(siteConfig.whatsappNumero, siteConfig.messageWhatsAppDefaut);

  return (
    <SmoothScroll>
      <div className="flex min-h-dvh flex-col bg-canvas">
        <Entete />
        <div className="flex-1">{children}</div>
        <PiedDePage whatsapp={whatsAppHref} />
        {whatsAppHref && <WhatsAppButton href={whatsAppHref} />}
      </div>
    </SmoothScroll>
  );
}
