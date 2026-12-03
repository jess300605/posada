-- Usuarios con acceso al panel de reservas. Crear una cuenta en Supabase Auth
-- no concede acceso: el usuario debe existir también en esta tabla.
-- Solo service_role la lee, así que los clientes anon/authenticated no ven nada.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

revoke all on table public.admins from anon, authenticated;
grant all on table public.admins to service_role;

comment on table public.admins is
  'Cuentas autorizadas para el panel /admin. Se agregan manualmente con service_role.';
