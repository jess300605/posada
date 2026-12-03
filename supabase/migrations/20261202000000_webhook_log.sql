-- Registro de CADA llamada al webhook de Wompi, para saber si Wompi llama,
-- qué respondimos y por qué. Los registros de Vercel (plan gratuito) duran
-- muy poco; esta tabla no. No guarda el cuerpo ni la firma (datos personales).

create table public.webhook_log (
  id uuid primary key default gen_random_uuid(),
  received_at timestamptz not null default now(),
  user_agent text,
  has_hash boolean not null,
  body_bytes integer not null,
  status integer not null,
  outcome text
);

create index webhook_log_received_idx on public.webhook_log (received_at desc);

alter table public.webhook_log enable row level security;
revoke all on table public.webhook_log from anon, authenticated;
grant all on table public.webhook_log to service_role;
