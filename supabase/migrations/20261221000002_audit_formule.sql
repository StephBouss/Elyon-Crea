-- Formule choisie sur l'accueil (bouton d'une formule → /audit-gratuit?formule=<slug>), enregistrée avec la demande.
-- Facultative : null quand le visiteur arrive sans formule. Le serveur n'écrit que des slugs connus.
alter table public.demandes_audit
  add column formule text check (formule is null or formule ~ '^[a-z0-9-]{1,60}$');
-- Les besoins (« site-vitrine », « ia ») n'ont besoin d'aucune migration : la colonne besoins est un text[] sans contrainte.
