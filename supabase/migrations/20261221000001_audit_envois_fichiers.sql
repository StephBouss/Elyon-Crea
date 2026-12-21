-- Traces des URL d'envoi de fichiers créées pour le formulaire d'audit.
-- Sert à limiter les envois à 10 URL par heure et par IP (anonymisée, même empreinte salée que demandes_audit).
-- Les lignes de plus de 24 h sont effacées chaque nuit par /api/cron/purge-fichiers.
create table public.envois_audit (
  upload_id uuid primary key,
  created_at timestamptz not null default now(),
  ip_hash text not null,
  nb_urls integer not null check (nb_urls between 1 and 5)
);
create index envois_audit_ip_recent on public.envois_audit (ip_hash, created_at desc);
alter table public.envois_audit enable row level security;
-- Aucune policy : seul le serveur (clé service_role) lit et écrit cette table.
grant all on public.envois_audit to service_role;
