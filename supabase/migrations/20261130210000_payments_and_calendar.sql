-- Pagos Wompi, reintentos de correo y bloqueos importados de Airbnb.
-- occupied_dates sigue sin datos personales: solo habitación y rango.

create table public.external_blocks (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  source text not null check (source in ('airbnb')),
  external_uid text not null,
  check_in date not null,
  check_out date not null,
  check (check_out > check_in),
  unique (room_id, source, external_uid)
);

create index external_blocks_room_dates_idx
  on public.external_blocks (room_id, check_in, check_out);

create table public.outbound_emails (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  kind text not null check (kind in ('guest_confirmation', 'host_alert')),
  last_error text,
  attempts integer not null default 0 check (attempts >= 0),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (booking_id, kind)
);

comment on table public.outbound_emails is
  'Si Resend falla, la reserva confirmada no se revierte. El cron reintenta las filas con sent_at nulo.';

-- Un fallo no debe borrar un envío ya logrado ni reiniciar el contador.
create or replace function public.outbound_emails_guard()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and old.sent_at is not null then
    new.sent_at := old.sent_at;
    new.last_error := old.last_error;
    new.attempts := old.attempts;
    return new;
  end if;

  if tg_op = 'UPDATE' and new.sent_at is null then
    new.attempts := old.attempts + 1;
  end if;

  return new;
end;
$$;

create trigger outbound_emails_guard
  before update on public.outbound_emails
  for each row
  execute function public.outbound_emails_guard();

-- La reserva pending y la revisión de solapes ocurren con la fila de la
-- habitación bloqueada, para que dos pagos simultáneos no ocupen las mismas fechas.
create or replace function public.create_pending_booking(
  p_room_id uuid,
  p_check_in date,
  p_check_out date,
  p_guests integer,
  p_guest_name text,
  p_guest_email text,
  p_guest_phone text,
  p_arrival_time time,
  p_notes text,
  p_subtotal numeric,
  p_cleaning_fee numeric,
  p_iva numeric,
  p_tourism_fee numeric,
  p_total numeric
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
  v_booking public.bookings%rowtype;
  v_nights integer;
begin
  select * into v_room
  from public.rooms
  where id = p_room_id
  for update;

  if not found or not v_room.active then
    raise exception 'room_unavailable' using errcode = 'P0001';
  end if;

  v_nights := p_check_out - p_check_in;
  if v_nights < v_room.min_nights then
    raise exception 'min_nights' using errcode = 'P0001';
  end if;

  if p_guests > v_room.capacity then
    raise exception 'too_many_guests' using errcode = 'P0001';
  end if;

  if exists (
    select 1
    from public.bookings
    where room_id = p_room_id
      and daterange(check_in, check_out, '[)') && daterange(p_check_in, p_check_out, '[)')
      and (
        status = 'confirmed'
        or (status = 'pending' and pending_until > now())
      )
  ) or exists (
    select 1
    from public.external_blocks
    where room_id = p_room_id
      and daterange(check_in, check_out, '[)') && daterange(p_check_in, p_check_out, '[)')
  ) then
    raise exception 'dates_unavailable' using errcode = 'P0001';
  end if;

  insert into public.bookings (
    room_id,
    check_in,
    check_out,
    guests,
    guest_name,
    guest_email,
    guest_phone,
    arrival_time,
    notes,
    subtotal,
    cleaning_fee,
    iva,
    tourism_fee,
    total,
    currency,
    status,
    pending_until
  )
  values (
    p_room_id,
    p_check_in,
    p_check_out,
    p_guests,
    p_guest_name,
    p_guest_email,
    nullif(p_guest_phone, ''),
    p_arrival_time,
    nullif(p_notes, ''),
    p_subtotal,
    p_cleaning_fee,
    p_iva,
    p_tourism_fee,
    p_total,
    'USD',
    'pending',
    now() + interval '15 minutes'
  )
  returning * into v_booking;

  return jsonb_build_object(
    'id', v_booking.id,
    'public_token', v_booking.public_token,
    'pending_until', v_booking.pending_until,
    'total', v_booking.total
  );
end;
$$;

revoke all on function public.create_pending_booking(
  uuid, date, date, integer, text, text, text, time, text, numeric, numeric, numeric, numeric, numeric
) from public, anon, authenticated;

grant execute on function public.create_pending_booking(
  uuid, date, date, integer, text, text, text, time, text, numeric, numeric, numeric, numeric, numeric
) to service_role;

drop view if exists public.occupied_dates;

create view public.occupied_dates
with (security_invoker = false, security_barrier = true)
as
select room_id, check_in, check_out
from public.bookings
where status = 'confirmed'
   or (status = 'pending' and pending_until > now())
union all
select room_id, check_in, check_out
from public.external_blocks;

comment on view public.occupied_dates is
  'Rangos ocupados por reservas directas (confirmadas o pending vigentes) y por calendarios externos. Sin datos del huésped.';

alter table public.external_blocks enable row level security;
alter table public.outbound_emails enable row level security;

revoke all on table public.external_blocks from anon, authenticated;
revoke all on table public.outbound_emails from anon, authenticated;
revoke all on table public.occupied_dates from anon, authenticated;

grant select on table public.occupied_dates to anon, authenticated;
grant all on table public.external_blocks to service_role;
grant all on table public.outbound_emails to service_role;
grant select on table public.occupied_dates to service_role;
