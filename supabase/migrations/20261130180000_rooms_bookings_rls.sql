-- Esquema de habitaciones, tarifas de temporada y reservas.
--
-- Las reservas confirmadas no pueden solaparse: lo garantiza un índice
-- de exclusión. Las reservas "pending" con pending_until todavía vigente
-- también ocupan la habitación, pero eso no puede expresarse como
-- restricción (una restricción no puede consultar la hora actual).
-- La vista occupied_dates aplica esa regla en cada lectura; la aplicación
-- debe consultarla antes de insertar una reserva.

create extension if not exists btree_gist with schema extensions;

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  capacity integer not null check (capacity > 0),
  base_rate numeric(12, 2) not null check (base_rate >= 0),
  cleaning_fee numeric(12, 2) not null default 0 check (cleaning_fee >= 0),
  min_nights integer not null default 1 check (min_nights > 0),
  active boolean not null default true
);

create table public.rates (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  start_date date not null,
  end_date date not null,
  nightly_rate numeric(12, 2) not null check (nightly_rate >= 0),
  check (end_date >= start_date)
);

create index rates_room_dates_idx
  on public.rates (room_id, start_date, end_date);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  public_token uuid not null unique default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete restrict,
  check_in date not null,
  check_out date not null,
  guests integer not null check (guests > 0),
  guest_name text not null,
  guest_email text not null,
  guest_phone text,
  arrival_time time,
  notes text,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  cleaning_fee numeric(12, 2) not null default 0 check (cleaning_fee >= 0),
  iva numeric(12, 2) not null default 0 check (iva >= 0),
  tourism_fee numeric(12, 2) not null default 0 check (tourism_fee >= 0),
  total numeric(12, 2) not null check (total >= 0),
  currency text not null default 'USD',
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'cancelled')),
  pending_until timestamptz,
  payment_reference text,
  wompi_link_id text,
  created_at timestamptz not null default now(),
  check (check_out > check_in),
  -- Una pendiente sin vencimiento no se puede tratar como ocupación temporal.
  check (status <> 'pending' or pending_until is not null),
  -- Solo confirmadas: el predicado no puede usar now().
  constraint bookings_no_overlapping_confirmed
    exclude using gist (
      room_id with =,
      daterange(check_in, check_out, '[)') with &&
    )
    where (status = 'confirmed')
);

create index bookings_room_stay_idx
  on public.bookings (room_id, check_in, check_out)
  where status in ('confirmed', 'pending');

create index bookings_pending_until_idx
  on public.bookings (pending_until)
  where status = 'pending';

create table public.processed_webhooks (
  transaction_id text primary key,
  received_at timestamptz not null default now()
);

comment on table public.bookings is
  'La exclusión evita dos confirmadas solapadas. Las pending vigentes se reservan en la aplicación y en occupied_dates, porque una restricción no puede evaluar now().';

comment on column public.bookings.public_token is
  'Identificador opaco para consultar una reserva sin exponer el id interno.';

comment on column public.bookings.pending_until is
  'Hasta cuándo una reserva pending bloquea fechas. Pasada esa hora deja de verse en occupied_dates.';

-- ---------------------------------------------------------------------------
-- Vista pública: ocupación, sin datos del huésped
-- ---------------------------------------------------------------------------

create view public.occupied_dates
with (security_invoker = false, security_barrier = true)
as
select
  room_id,
  check_in,
  check_out
from public.bookings
where status = 'confirmed'
   or (status = 'pending' and pending_until > now());

comment on view public.occupied_dates is
  'Rangos ocupados (confirmados o pending vigentes). security_invoker = false para leer bookings sin conceder SELECT sobre esa tabla ni sus columnas personales. security_barrier evita fugas por predicados.';

-- ---------------------------------------------------------------------------
-- RLS
-- El rol service_role omite RLS y es el único que escribe.
-- anon y authenticated solo leen habitaciones y la vista de ocupación.
-- ---------------------------------------------------------------------------

alter table public.rooms enable row level security;
alter table public.rates enable row level security;
alter table public.bookings enable row level security;
alter table public.processed_webhooks enable row level security;

revoke all on table public.rooms from anon, authenticated;
revoke all on table public.rates from anon, authenticated;
revoke all on table public.bookings from anon, authenticated;
revoke all on table public.processed_webhooks from anon, authenticated;
revoke all on table public.occupied_dates from anon, authenticated;

grant select on table public.rooms to anon, authenticated;
grant select on table public.occupied_dates to anon, authenticated;

grant all on table public.rooms to service_role;
grant all on table public.rates to service_role;
grant all on table public.bookings to service_role;
grant all on table public.processed_webhooks to service_role;
grant select on table public.occupied_dates to service_role;

create policy rooms_public_read
  on public.rooms
  for select
  to anon, authenticated
  using (true);

-- rates, bookings y processed_webhooks no tienen políticas para
-- anon/authenticated: RLS las deja inaccesibles. No hay políticas de
-- insert, update ni delete para ningún rol de cliente.

-- ---------------------------------------------------------------------------
-- Semillas: las tres habitaciones del sitio.
-- Precio y cupo salen del catálogo actual. cleaning_fee queda en 0 y
-- min_nights en 1 porque el sitio todavía no publica esos valores.
-- ---------------------------------------------------------------------------

insert into public.rooms (
  id,
  slug,
  name,
  description,
  capacity,
  base_rate,
  cleaning_fee,
  min_nights,
  active
)
values
  (
    '11111111-1111-4111-8111-111111111111',
    'suite-jardin',
    'Suite Jardín',
    'Un refugio sereno rodeado de plantas tropicales, pensado para descansar sin prisa.',
    2,
    89.00,
    0,
    1,
    true
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'casa-del-cafe',
    'Casa del Café',
    'Espacios amplios, madera cálida y el aroma del café de altura en cada mañana.',
    4,
    115.00,
    0,
    1,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    'habitacion-volcan',
    'Habitación Volcán',
    'Un espacio íntimo y luminoso para reconectar con lo esencial y con la naturaleza.',
    2,
    72.00,
    0,
    1,
    true
  )
on conflict (slug) do nothing;
