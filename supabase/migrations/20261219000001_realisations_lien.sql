-- Lien vers le projet en ligne (site livré), consultable depuis la galerie de l'accueil.
alter table public.realisations
  add column lien text check (lien is null or lien ~ '^https://');
