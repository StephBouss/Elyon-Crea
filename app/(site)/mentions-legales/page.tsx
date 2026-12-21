import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Mail, MapPin, Phone } from "lucide-react";
import { A_CONFIRMER, siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales et politique de confidentialité du site Elyon Créa.",
  alternates: { canonical: "/mentions-legales" },
};

/** Date à modifier à chaque changement du contenu de la page. */
const MISE_A_JOUR = "décembre 2026";

/**
 * Informations légales, tirées de la fiche unique d'enregistrement ANPI-Gabon (« fiche circuit »).
 * Les numéros CNSS / CNAMGS et les données personnelles du fondateur n'ont pas à être publiés.
 */
const EDITEUR = {
  raisonSociale: siteConfig.nom,
  formeJuridique: "Entreprise individuelle",
  rccm: "RG LBV 2018A42050",
  nif: "296437 G",
  siege: "Okala Carrière (près du CES Mikolongo), Akanda — B.P. 13173",
  directeurPublication: "M. Stéphane Boussougou Iphuphu",
  activite: "Prestation de services dans le domaine de la communication",
  dureeConservation: "3 ans après notre dernier échange, puis suppression. Les fichiers joints sont supprimés en même temps que la demande",
};

const LIEN = "font-medium text-magenta-text-dark underline underline-offset-4 break-words hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan";

function Section({ id, numero, titre, children }: { id: string; numero: number; titre: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-titre`} className="scroll-mt-28">
      <h2 id={`${id}-titre`} className="font-display text-[clamp(1.25rem,2.2vw,1.5rem)] leading-snug font-semibold text-ink">
        <span className="me-2 text-magenta-text-dark">{numero}.</span>{titre}
      </h2>
      <div className="mt-4 space-y-4 text-[1.0625rem] leading-relaxed text-ink-muted">{children}</div>
    </section>
  );
}

/** Tableau « libellé → valeur » : empilé sur mobile, sur deux colonnes dès la tablette. */
function Fiche({ lignes }: { lignes: [string, React.ReactNode][] }) {
  return (
    <dl className="rounded-xl border border-line bg-raised/70 px-5 py-2 md:px-6">
      {lignes.map(([libelle, valeur]) => (
        <div key={libelle} className="grid grid-cols-1 gap-1 border-b border-line py-3 last:border-b-0 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-4">
          <dt className="text-sm font-semibold text-ink-muted">{libelle}</dt>
          <dd className={cn("min-w-0 break-words text-ink", valeur === A_CONFIRMER && "text-ink-muted italic")}>{valeur}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function MentionsLegalesPage() {
  const mail = <a href={`mailto:${siteConfig.email}`} className={LIEN}>{siteConfig.email}</a>;
  const tel = siteConfig.telephoneAffiche;
  const telHref = tel.replace(/[^+\d]/g, "");

  return (
    <main id="contenu">
      <header className="relative isolate overflow-hidden border-b border-line pt-32 pb-14 md:pt-40 md:pb-20">
        <div aria-hidden data-allow-overflow className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <span className="absolute -top-32 right-[-10%] size-[28rem] rounded-full bg-magenta/25 blur-3xl" />
        </div>
        <div className="mx-auto w-full max-w-7xl px-5 md:px-10">
          <nav aria-label="Fil d'Ariane">
            <ol className="flex items-center gap-2 text-sm text-ink-muted">
              <li><Link href="/" className="rounded-sm hover:text-ink focus-visible:outline-2 focus-visible:outline-cyan">Accueil</Link></li>
              <li aria-hidden><ChevronRight size={14} /></li>
              <li aria-current="page" className="text-magenta-text-dark">Mentions légales</li>
            </ol>
          </nav>
          <h1 className="text-display mt-5 text-ink">Mentions légales</h1>
          <p className="mt-4 text-ink-muted">Dernière mise à jour : {MISE_A_JOUR}</p>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-5 py-14 md:px-10 md:py-20">
        <div className="max-w-3xl space-y-12 md:space-y-14">
          <Section id="editeur" numero={1} titre="Éditeur du site">
            <Fiche lignes={[
              ["Raison sociale", EDITEUR.raisonSociale],
              ["Forme juridique", EDITEUR.formeJuridique],
              ["Activité", EDITEUR.activite],
              ["RCCM", EDITEUR.rccm],
              ["NIF", EDITEUR.nif],
              ["Siège social", EDITEUR.siege],
              ["Pays", "République gabonaise"],
              ["E-mail", mail],
              ["Téléphone", tel],
            ]} />
          </Section>

          <Section id="directeur" numero={2} titre="Directeur de la publication">
            <p>Le directeur de la publication est {EDITEUR.directeurPublication}, fondateur et exploitant d’{siteConfig.nom}. Pour toute question sur le contenu du site, écrivez-nous à {mail}.</p>
          </Section>

          <Section id="hebergement" numero={3} titre="Hébergement">
            <Fiche lignes={[
              ["Hébergeur", "Vercel Inc."],
              ["Adresse", "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis"],
              ["Site web", <a key="v" href="https://vercel.com" target="_blank" rel="noopener noreferrer" className={LIEN}>vercel.com</a>],
            ]} />
            <p>Les données du site (contenus, demandes d’audit et fichiers joints) sont stockées par Supabase, sur des serveurs situés dans l’Union européenne (Irlande). Les e-mails de confirmation sont envoyés par Resend.</p>
          </Section>

          <Section id="propriete-intellectuelle" numero={4} titre="Propriété intellectuelle">
            <p>L’ensemble des contenus du site (textes, images, illustrations, logos, animations, noms, slogans et marques) est la propriété exclusive d’{siteConfig.nom} ou de ses partenaires et clients, qui en ont autorisé la présentation.</p>
            <p>Toute reproduction, représentation, modification, publication ou adaptation de tout ou partie de ces éléments, quel que soit le moyen utilisé, est interdite sans l’autorisation écrite préalable d’{siteConfig.nom}.</p>
          </Section>

          <Section id="donnees-personnelles" numero={5} titre="Protection des données personnelles">
            <p>Le formulaire « Audit gratuit » collecte : votre nom, votre e-mail, le nom et le secteur de votre entreprise, votre téléphone, votre budget, vos besoins, votre message, vos liens et les fichiers que vous joignez. Votre adresse IP est enregistrée sous une forme chiffrée et non réversible, uniquement pour limiter les envois abusifs.</p>
            <p>Ces informations servent seulement à répondre à votre demande et à préparer votre audit. Elles ne sont ni vendues ni transmises à des tiers, en dehors des prestataires techniques cités plus haut (hébergement, stockage, envoi d’e-mails). Vous ne recevez nos actualités que si vous avez coché la case prévue à cet effet.</p>
            <p>Durée de conservation : {EDITEUR.dureeConservation}.</p>
            <p>Conformément à la loi gabonaise sur la protection des données à caractère personnel, vous pouvez accéder à vos données, les faire corriger ou supprimer, et vous opposer à leur utilisation. Pour exercer ces droits, écrivez-nous à {mail}.</p>
          </Section>

          <Section id="cookies" numero={6} titre="Cookies">
            <p>Le site n’utilise aucun cookie publicitaire ni de mesure d’audience. Seuls des éléments techniques, nécessaires à son bon fonctionnement, peuvent être enregistrés par votre navigateur.</p>
            <p>Vous pouvez configurer votre navigateur pour refuser les cookies ; le site reste consultable.</p>
          </Section>

          <Section id="loi-applicable" numero={7} titre="Loi applicable">
            <p>Les présentes mentions légales sont régies par le droit gabonais. En cas de litige, les tribunaux compétents de Libreville (République gabonaise) seront seuls compétents.</p>
          </Section>

          <Section id="contact" numero={8} titre="Contact">
            <ul className="space-y-1 rounded-xl border border-line bg-raised/70 p-5 md:p-6">
              <li className="flex min-h-11 items-center gap-3"><Mail aria-hidden size={18} className="shrink-0 text-magenta-text-dark" />{mail}</li>
              <li className="flex min-h-11 items-center gap-3 text-ink"><MapPin aria-hidden size={18} className="shrink-0 text-magenta-text-dark" />Okala Carrière, Akanda — Gabon</li>
              <li className="flex min-h-11 items-center gap-3">
                <Phone aria-hidden size={18} className="shrink-0 text-magenta-text-dark" />
                {telHref.length > 4 ? <a href={`tel:${telHref}`} className={LIEN}>{tel}</a> : <span className="text-ink">{tel}</span>}
              </li>
            </ul>
          </Section>
        </div>
      </div>
    </main>
  );
}
