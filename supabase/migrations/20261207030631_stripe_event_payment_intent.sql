-- Remember a full refund or dispute by payment intent.
-- checkout.session.completed can be retried, or it can arrive after the refund.
-- The grant looks this column up and does not turn that charge back on.
-- Clients still have no policy on stripe_events; only the service role writes it.

alter table public.stripe_events
  add column if not exists payment_intent_id text;

comment on column public.stripe_events.payment_intent_id is
  'Set when a full refund or a dispute revokes access. A later grant for the '
  'same payment intent stays refunded. Null on every other event, including a '
  'partial refund.';

create index if not exists stripe_events_payment_intent_id_idx
  on public.stripe_events (payment_intent_id);
