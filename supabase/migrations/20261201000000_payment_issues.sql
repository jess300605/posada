-- Pagos recibidos que NO terminaron en una reserva confirmada.
-- Cada fila es dinero cobrado que hay que reembolsar o resolver a mano en Wompi.

create table public.payment_issues (
  id uuid primary key default gen_random_uuid(),
  transaction_id text not null,
  booking_id uuid references public.bookings (id) on delete set null,
  reason text not null check (reason in (
    'booking_not_found',
    'amount_or_approval_mismatch',
    'not_real_transaction',
    'booking_cancelled',
    'dates_conflict'
  )),
  amount_paid numeric(10, 2) not null check (amount_paid >= 0),
  status text not null default 'open' check (status in ('open', 'refunded', 'resolved')),
  notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  unique (transaction_id, reason)
);

create index payment_issues_open_idx on public.payment_issues (status, created_at);

comment on table public.payment_issues is
  'Pagos con problema. Wompi no expone API de reembolsos en las integraciones revisadas: se resuelven manualmente desde su panel.';

alter table public.payment_issues enable row level security;
revoke all on table public.payment_issues from anon, authenticated;
grant all on table public.payment_issues to service_role;
