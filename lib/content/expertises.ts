import { Lightbulb, PenTool, Monitor, Camera, Radio, Megaphone, CalendarDays, Printer, Gift, Video, ChartColumnIncreasing, type LucideIcon } from "lucide-react";

export type Prestation = { label: string; desc: string };
type Pole = { icone: LucideIcon; titre: string; sousTitre?: string; items: Prestation[] };

// Contenu de l’export Banani ElyonServicesDetailed.
export const POLES: Pole[] = [
  {
    icone: Lightbulb,
    titre: 'Conseil & Stratégie',
    items: [
      { label: 'Audit de marque', desc: 'Analyse complète de votre image, de vos forces et de vos axes d\'amélioration pour poser des bases solides.' },
      { label: 'Positionnement', desc: 'Définition de votre place unique sur le marché et de ce qui vous différencie durablement de la concurrence.' },
      { label: 'Plateforme de marque', desc: 'Formalisation de votre vision, mission, valeurs et promesse en un document de référence stratégique.' },
      { label: 'Stratégie de communication', desc: 'Élaboration d\'un plan de communication cohérent, adapté à vos cibles et à vos objectifs business.' },
      { label: 'Plan média', desc: 'Sélection des canaux et des investissements médias pour maximiser votre couverture et votre impact.' },
      { label: 'Naming', desc: 'Création d\'un nom de marque mémorable, disponible et porteur de sens pour votre positionnement.' },
    ],
  },
  {
    icone: PenTool,
    titre: 'Identité & Création',
    sousTitre: 'Studio graphique',
    items: [
      { label: 'Logo', desc: 'Conception d\'un logo unique, déclinable sur tous supports, représentant fidèlement votre identité.' },
      { label: 'Charte graphique', desc: 'Définition des règles d\'utilisation de votre identité : couleurs, typographies, espacements et tons.' },
      { label: 'Direction artistique', desc: 'Définition et cohérence de l\'univers visuel global de votre marque sur l\'ensemble des supports.' },
      { label: 'Papeterie', desc: 'Création de cartes de visite, en-têtes, signatures email et tout support de papeterie professionnelle.' },
      { label: 'Illustrations', desc: 'Création d\'illustrations sur mesure pour enrichir votre univers graphique et renforcer votre singularité.' },
    ],
  },
  {
    icone: Monitor,
    titre: 'Web & Digital',
    items: [
      { label: 'Sites vitrines', desc: 'Conception et développement de sites institutionnels modernes, rapides et représentatifs de votre marque.' },
      { label: 'Landing pages', desc: 'Pages d\'atterrissage optimisées pour la conversion, pensées pour vos campagnes publicitaires.' },
      { label: 'E-commerce', desc: 'Boutiques en ligne performantes avec catalogue produit, paiement sécurisé et gestion des commandes.' },
      { label: 'UX/UI', desc: 'Design d\'interfaces intuitives et agréables, centrées sur l\'expérience utilisateur et la fluidité de navigation.' },
      { label: 'SEO/SEA', desc: 'Optimisation du référencement naturel et gestion des campagnes payantes pour maximiser votre visibilité.' },
      { label: 'Emailing', desc: 'Création et envoi de campagnes d\'emailing ciblées, personnalisées et analysées pour engager vos contacts.' },
      { label: 'Maintenance', desc: 'Suivi technique, mises à jour de sécurité et évolutions de votre plateforme pour garantir sa pérennité.' },
    ],
  },
  {
    icone: Camera,
    titre: 'Social Media & Contenu',
    items: [
      { label: 'Ligne éditoriale', desc: 'Définition du ton, des thématiques et du calendrier de contenu alignés avec votre stratégie de marque.' },
      { label: 'Calendrier', desc: 'Planification mensuelle des publications pour maintenir une présence régulière et cohérente sur les réseaux.' },
      { label: 'Visuels', desc: 'Création de visuels percutants et cohérents avec votre charte graphique pour chaque publication.' },
      { label: 'Community management', desc: 'Animation de vos communautés, réponses aux commentaires et interactions quotidiennes avec vos abonnés.' },
      { label: 'Reporting', desc: 'Analyse mensuelle de vos performances : portée, engagement, croissance et recommandations d\'optimisation.' },
    ],
  },
  {
    icone: Radio,
    titre: 'Publicité Média',
    sousTitre: 'ATL',
    items: [
      { label: 'Campagnes TV/Radio', desc: 'Conception et diffusion de campagnes publicitaires sur les chaînes TV et stations radio nationales.' },
      { label: 'Spots', desc: 'Production de spots publicitaires courts et impactants adaptés à la diffusion télévision ou radio.' },
      { label: 'Affichage grand format', desc: 'Conception et achat d\'espaces d\'affichage urbain : panneaux 4x3, abribus, mobilier urbain.' },
      { label: 'Presse', desc: 'Conception d\'annonces presse adaptées aux formats de vos titres cibles, print et digital.' },
      { label: 'Achat d\'espace', desc: 'Négociation et acquisition des meilleurs espaces médias au meilleur rapport qualité/prix pour votre budget.' },
    ],
  },
  {
    icone: Megaphone,
    titre: 'Activation & Marketing Terrain',
    sousTitre: 'BTL',
    items: [
      { label: 'Street marketing', desc: 'Actions de communication directe en milieu urbain pour créer du buzz et toucher vos cibles au quotidien.' },
      { label: 'PLV', desc: 'Conception et production de publicité sur lieu de vente pour dynamiser vos points de distribution.' },
      { label: 'Animations', desc: 'Organisation d\'animations en point de vente ou en espace public pour engager directement vos consommateurs.' },
      { label: 'Échantillonnage', desc: 'Distribution d\'échantillons et de produits test pour faire découvrir votre offre à grande échelle.' },
      { label: 'Jeux-concours', desc: 'Création et animation de jeux-concours pour générer de l\'engagement et enrichir votre base de contacts.' },
    ],
  },
  {
    icone: CalendarDays,
    titre: 'Événementiel',
    items: [
      { label: 'Organisation d\'événements', desc: 'Conception et coordination complète de vos événements professionnels : lancements, conférences, soirées.' },
      { label: 'Stands', desc: 'Design et fabrication de stands sur mesure pour vos participations à des salons et foires professionnelles.' },
      { label: 'Scénographie', desc: 'Création de l\'univers visuel et spatial de votre événement pour une expérience immersive et mémorable.' },
      { label: 'Signalétique', desc: 'Conception de tous les supports de signalétique directionnelle et décorative pour votre événement.' },
      { label: 'Invitations', desc: 'Création et gestion des invitations, de la conception graphique à l\'envoi et au suivi des confirmations.' },
    ],
  },
  {
    icone: Printer,
    titre: 'Impression & Production',
    sousTitre: 'Print',
    items: [
      { label: 'Petit & grand format', desc: 'Impression de tous vos supports, des cartes de visite aux bâches publicitaires de grande taille.' },
      { label: 'Bâches', desc: 'Production de bâches vinyle intérieur et extérieur pour vos événements, façades et points de vente.' },
      { label: 'Kakémonos', desc: 'Impression et montage de kakémonos rétractables, idéaux pour vos événements et salons professionnels.' },
      { label: 'Enseignes', desc: 'Fabrication d\'enseignes lumineuses, découpées ou sérigraphiées pour identifier votre point de vente.' },
      { label: 'Packaging', desc: 'Conception et impression de packagings attractifs qui valorisent vos produits en point de vente.' },
    ],
  },
  {
    icone: Gift,
    titre: 'Objets Publicitaires & Goodies',
    items: [
      { label: 'Textile', desc: 'Impression et broderie sur vêtements (t-shirts, polos, casquettes) pour vos équipes et vos événements.' },
      { label: 'Mugs', desc: 'Personnalisation de mugs et gobelets thermiques à votre image, idéaux pour fidéliser vos clients.' },
      { label: 'Stylos', desc: 'Stylos et fournitures de bureau marqués à votre logo, utiles et visibles au quotidien.' },
      { label: 'Tote bags', desc: 'Création de tote bags personnalisés en coton ou non-tissé pour valoriser votre marque au quotidien.' },
      { label: 'Clés USB', desc: 'Clés USB personnalisées à votre logo, pratiques et appréciées comme goodies ou cadeaux clients.' },
      { label: 'Marquage', desc: 'Application de votre identité (logo, slogan, URL) sur tout type de support par sérigraphie, gravure ou transfert.' },
    ],
  },
  {
    icone: Video,
    titre: 'Production Audiovisuelle',
    items: [
      { label: 'Films institutionnels', desc: 'Réalisation de films d\'entreprise qui valorisent votre histoire, vos équipes et votre savoir-faire.' },
      { label: 'Spots', desc: 'Production de spots publicitaires vidéo percutants pour diffusion TV, web et réseaux sociaux.' },
      { label: 'Motion design', desc: 'Création d\'animations graphiques et de vidéos animées pour présenter vos contenus de façon dynamique.' },
      { label: 'Photo', desc: 'Shootings photo professionnels : produits, équipes, événements et contenus pour vos supports de communication.' },
      { label: 'Voix-off', desc: 'Enregistrement et production de voix-off professionnelles pour vos vidéos, spots radio et présentations.' },
    ],
  },
  {
    icone: ChartColumnIncreasing,
    titre: 'Déploiement, Coordination & Mesure',
    items: [
      { label: 'Coordination de production', desc: 'Supervision et coordination de l\'ensemble des prestataires et équipes impliqués dans votre campagne.' },
      { label: 'Pose', desc: 'Installation terrain de vos supports print, enseignes, bâches et PLV par nos équipes dédiées.' },
      { label: 'Suivi de campagne', desc: 'Monitoring en temps réel de l\'avancement et de la diffusion de votre campagne sur tous les canaux.' },
      { label: 'KPI', desc: 'Définition et suivi des indicateurs clés de performance pour mesurer l\'atteinte de vos objectifs.' },
      { label: 'ROI', desc: 'Analyse du retour sur investissement de chaque action pour optimiser vos prochaines campagnes.' },
    ],
  },
];
