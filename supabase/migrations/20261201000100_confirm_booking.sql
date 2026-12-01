-- Confirma una reserva tras un pago aprobado, sin pisar otras ocupaciones.
-- Revisa reservas confirmadas, pending vigentes de OTRAS reservas y bloqueos
-- importados de Airbnb. Si hay choque devuelve 'conflict' (el pago queda
-- registrado como incidencia para reembolsarlo a mano).

create or replace function public.confirm_booking(
  p_booking_id uuid,
  p_payment_reference text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking public.bookings%rowtype;
begin
  select * into v_booking from public.bookings where id = p_booking_id;
  if not found then
    return 'not_found';
  end if;

  -- Mismo candado que create_pending_booking: serializa por habitación.
  perform 1 from public.rooms where id = v_booking.room_id for update;

  select * into v_booking from public.bookings where id = p_booking_id for update;

  if v_booking.status = 'confirmed' then
    return 'unchanged';
  end if;

  if exists (
    select 1
    from public.bookings b
    where b.room_id = v_booking.room_id
      and b.id <> v_booking.id
      and daterange(b.check_in, b.check_out, '[)') && daterange(v_booking.check_in, v_booking.check_out, '[)')
      and (b.status = 'confirmed' or (b.status = 'pending' and b.pending_until > now()))
  ) or exists (
    select 1
    from public.external_blocks e
    where e.room_id = v_booking.room_id
      and daterange(e.check_in, e.check_out, '[)') && daterange(v_booking.check_in, v_booking.check_out, '[)')
  ) then
    return 'conflict';
  end if;

  update public.bookings
  set status = 'confirmed',
      payment_reference = p_payment_reference
  where id = v_booking.id;

  return 'confirmed';
exception
  when exclusion_violation then
    return 'conflict';
end;
$$;

revoke all on function public.confirm_booking(uuid, text) from public, anon, authenticated;
grant execute on function public.confirm_booking(uuid, text) to service_role;
