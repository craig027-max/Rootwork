-- Activation codes: a prepaid, single-use code that grants one year of
-- Single Scholar with no payment on our site (MyScholarShop / Step Up).
-- Email-plus parental consent: the grown-up must type the Step Up email tied to
-- the code's order, then open a single-use link sent to that email, before the
-- seat is granted. Apply after 20261207030631. See docs/activation-codes.md.
--
-- NOT auto-applied. Applying this to the production project needs Craig's yes.
--
-- Server-write boundary (same as entitlements): only the service role touches
-- these tables. RLS is on with NO policies and all grants are revoked from
-- anon/authenticated, so a client can neither read hashes nor redeem by writing
-- rows. The functions below are executable by the service role only (the
-- /api/codes/* Pages Functions).
--
-- Nothing here stores a plaintext code, a plaintext email, or a plaintext token:
--   code_hash   = sha256 hex of the normalized code (uppercase, no dashes/spaces)
--   email_hash  = sha256 hex of 'ww-email:' || code_hash || ':' || normalized email
--                 (normalized = trimmed, lowercased). Per-code, so one email
--                 appearing on two codes gives two different hashes. The family
--                 types the email again at redemption, so no plaintext is needed.
--   token_hash  = sha256 hex of the random confirmation token in the emailed link

-- 1. Entitlements learn one more source. A code-granted row is an ordinary
--    Single Scholar entitlement (tier 'single', 1 seat, status 'active') whose
--    expires_at ends access, so the existing entitlement check needs no fork.
alter table public.entitlements
  drop constraint if exists entitlements_source_check;
alter table public.entitlements
  add constraint entitlements_source_check
  check (source in ('stripe', 'pep', 'manual', 'code'));

-- 2. Codes. One row per code. Hashes only.
create table if not exists public.activation_codes (
  id             uuid primary key default gen_random_uuid(),
  code_hash      text not null unique check (code_hash ~ '^[0-9a-f]{64}$'),
  email_hash     text not null check (email_hash ~ '^[0-9a-f]{64}$'),
  order_id       text not null check (char_length(order_id) between 1 and 120),
  batch_id       uuid not null,
  product        text not null default 'single_scholar'
                   check (product in ('single_scholar')),
  term_months    int  not null default 12 check (term_months = 12),
  redeem_by      timestamptz,
  created_at     timestamptz not null default now(),
  redeemed_at    timestamptz,
  redeemed_by    uuid references public.profiles(id) on delete set null,
  revoked_at     timestamptz,
  revoked_reason text,
  constraint activation_codes_redeemed_pair
    check (redeemed_by is null or redeemed_at is not null)
);

comment on table public.activation_codes is
  'Prepaid single-use activation codes (sha256 of the normalized code and of the '
  'order email, never plaintext). Service role only.';

create index if not exists activation_codes_order_idx
  on public.activation_codes (order_id);
create index if not exists activation_codes_batch_idx
  on public.activation_codes (batch_id);

alter table public.activation_codes enable row level security;
revoke all on table public.activation_codes from public, anon, authenticated;

-- 3. Pending confirmations. One emailed link per row. A pending row holds the
--    code for the account that started it (nobody else can start it) but does
--    NOT consume the code. At most one open row per code.
create table if not exists public.activation_confirmations (
  id           uuid primary key default gen_random_uuid(),
  code_id      uuid not null references public.activation_codes(id) on delete cascade,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  token_hash   text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null,
  used_at      timestamptz,
  cancelled_at timestamptz
);

create unique index if not exists activation_confirmations_one_open_idx
  on public.activation_confirmations (code_id)
  where used_at is null and cancelled_at is null;

alter table public.activation_confirmations enable row level security;
revoke all on table public.activation_confirmations from public, anon, authenticated;

-- 4. Consent record: one row per redeemed code. Written in the same transaction
--    as the seat, so a seat never exists without it.
create table if not exists public.activation_consents (
  id              uuid primary key default gen_random_uuid(),
  code_id         uuid not null unique references public.activation_codes(id) on delete cascade,
  parent_id       uuid references public.profiles(id) on delete set null,
  confirmation_id uuid references public.activation_confirmations(id) on delete set null,
  method          text not null check (method = 'email_plus'),
  consented_at    timestamptz not null default now()
);

alter table public.activation_consents enable row level security;
revoke all on table public.activation_consents from public, anon, authenticated;

-- 5. Failed attempts, for slowing down guessing. Only failures are logged.
create table if not exists public.activation_code_attempts (
  id           bigint generated always as identity primary key,
  user_id      uuid,
  ip_hash      text,
  outcome      text not null,
  attempted_at timestamptz not null default now()
);

create index if not exists activation_code_attempts_user_idx
  on public.activation_code_attempts (user_id, attempted_at desc);
create index if not exists activation_code_attempts_ip_idx
  on public.activation_code_attempts (ip_hash, attempted_at desc);
create index if not exists activation_code_attempts_at_idx
  on public.activation_code_attempts (attempted_at);

alter table public.activation_code_attempts enable row level security;
revoke all on table public.activation_code_attempts from public, anon, authenticated;

-- 6. START: the grown-up typed a code and an email. Checks everything a redeem
--    would, then opens ONE pending confirmation for this account. Nothing is
--    granted and the code is not consumed. The caller emails the link.
--
-- Returns jsonb { status, expires_at? }: pending | email_mismatch | in_progress |
--   used | expired | revoked | unknown | already_active | consent_required |
--   rate_limited
create or replace function public.start_activation_code(
  p_user_id    uuid,
  p_code_hash  text,
  p_email_hash text,
  p_ip_hash    text,
  p_token_hash text
)
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_now     timestamptz := now();
  v_window  interval := interval '15 minutes';
  v_role    text;
  v_code    public.activation_codes%rowtype;
  v_ent     public.entitlements%rowtype;
  v_open    public.activation_confirmations%rowtype;
  v_expires timestamptz;
  v_fail    text;
begin
  if p_user_id is null
     or p_code_hash  is null or p_code_hash  !~ '^[0-9a-f]{64}$'
     or p_email_hash is null or p_email_hash !~ '^[0-9a-f]{64}$'
     or p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('status', 'unknown');
  end if;

  -- Serialize this parent's attempts. Lock order everywhere: profile, code, confirmation.
  select role into v_role from public.profiles where id = p_user_id for update;
  if not found or v_role is distinct from 'parent' then
    return jsonb_build_object('status', 'consent_required');
  end if;

  -- Slow down guessing: 10 failures per account or 30 per IP in 15 minutes.
  if (select count(*) from public.activation_code_attempts
        where user_id = p_user_id and attempted_at > v_now - v_window) >= 10
     or (p_ip_hash is not null and
         (select count(*) from public.activation_code_attempts
            where ip_hash = p_ip_hash and attempted_at > v_now - v_window) >= 30)
  then
    return jsonb_build_object('status', 'rate_limited');
  end if;

  select * into v_code from public.activation_codes
    where code_hash = p_code_hash for update;

  if not found then
    v_fail := 'unknown';
  elsif v_code.email_hash <> p_email_hash then
    v_fail := 'email_mismatch';
  elsif v_code.redeemed_at is not null then
    v_fail := 'used';
  elsif v_code.revoked_at is not null then
    v_fail := 'revoked';
  elsif v_code.redeem_by is not null and v_code.redeem_by <= v_now then
    v_fail := 'expired';
  end if;

  if v_fail is null then
    -- A stale link no longer holds the code.
    update public.activation_confirmations
      set cancelled_at = v_now
      where code_id = v_code.id and used_at is null and cancelled_at is null
        and expires_at <= v_now;
    select * into v_open from public.activation_confirmations
      where code_id = v_code.id and used_at is null and cancelled_at is null
      for update;
    -- Another account is partway through this code: it cannot be taken over.
    if v_open.id is not null and v_open.user_id <> p_user_id then
      v_fail := 'in_progress';
    end if;
  end if;

  if v_fail is not null then
    insert into public.activation_code_attempts (user_id, ip_hash, outcome)
      values (p_user_id, p_ip_hash, v_fail);
    delete from public.activation_code_attempts
      where attempted_at < v_now - interval '7 days';
    return jsonb_build_object('status', v_fail);
  end if;

  -- A parent who already has an active license keeps the code for later
  -- (or for someone else). Nothing is held or consumed.
  select * into v_ent from public.entitlements where parent_id = p_user_id;
  if found and v_ent.status = 'active'
     and (v_ent.expires_at is null or v_ent.expires_at > v_now) then
    return jsonb_build_object('status', 'already_active', 'expires_at', v_ent.expires_at);
  end if;

  -- One email per minute per code.
  if v_open.id is not null and v_open.created_at > v_now - interval '1 minute' then
    return jsonb_build_object('status', 'rate_limited');
  end if;

  -- Same account asking again: the new link replaces the old one.
  if v_open.id is not null then
    update public.activation_confirmations set cancelled_at = v_now where id = v_open.id;
  end if;

  v_expires := v_now + interval '24 hours';
  insert into public.activation_confirmations (code_id, user_id, token_hash, created_at, expires_at)
    values (v_code.id, p_user_id, p_token_hash, v_now, v_expires);

  return jsonb_build_object('status', 'pending', 'expires_at', v_expires);
end;
$$;

-- 7. CANCEL: the email could not be sent, so the hold is dropped at once.
create or replace function public.cancel_activation_confirmation(p_token_hash text)
returns void
language sql
security invoker
set search_path = public, pg_temp
as $$
  update public.activation_confirmations
    set cancelled_at = now()
    where token_hash = p_token_hash and used_at is null and cancelled_at is null;
$$;

-- 8. CONFIRM: the emailed link was opened. Atomic: locks the account's profile,
--    the code and the confirmation, then marks the code used, records the
--    consent, and grants the seat to the account that STARTED the confirmation,
--    in one transaction. Exactly 12 calendar months from this moment.
--    Opening the link needs no sign-in: the token (256 random bits, single use,
--    24 hours, only ever sent to the order's email) is the proof.
--
-- Returns jsonb { status, expires_at? }: redeemed | link_invalid | link_used |
--   link_expired | used | revoked | expired | already_active | consent_required |
--   rate_limited
create or replace function public.confirm_activation_code(
  p_token_hash text,
  p_ip_hash    text default null
)
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_now     timestamptz := now();
  v_window  interval := interval '15 minutes';
  v_pre     public.activation_confirmations%rowtype;
  v_conf    public.activation_confirmations%rowtype;
  v_code    public.activation_codes%rowtype;
  v_ent     public.entitlements%rowtype;
  v_role    text;
  v_expires timestamptz;
begin
  if p_ip_hash is not null and
     (select count(*) from public.activation_code_attempts
        where ip_hash = p_ip_hash and attempted_at > v_now - v_window) >= 30 then
    return jsonb_build_object('status', 'rate_limited');
  end if;

  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then
    insert into public.activation_code_attempts (user_id, ip_hash, outcome)
      values (null, p_ip_hash, 'link_invalid');
    return jsonb_build_object('status', 'link_invalid');
  end if;

  select * into v_pre from public.activation_confirmations where token_hash = p_token_hash;
  if v_pre.id is null then
    insert into public.activation_code_attempts (user_id, ip_hash, outcome)
      values (null, p_ip_hash, 'link_invalid');
    return jsonb_build_object('status', 'link_invalid');
  end if;

  -- Same lock order as start: profile, code, confirmation.
  select role into v_role from public.profiles where id = v_pre.user_id for update;
  select * into v_code from public.activation_codes where id = v_pre.code_id for update;
  select * into v_conf from public.activation_confirmations where id = v_pre.id for update;

  if v_conf.used_at is not null then
    return jsonb_build_object('status', 'link_used');
  end if;
  if v_conf.cancelled_at is not null or v_conf.expires_at <= v_now then
    return jsonb_build_object('status', 'link_expired');
  end if;
  if v_code.redeemed_at is not null then
    return jsonb_build_object('status', 'used');
  end if;
  if v_code.revoked_at is not null then
    return jsonb_build_object('status', 'revoked');
  end if;
  if v_code.redeem_by is not null and v_code.redeem_by <= v_now then
    return jsonb_build_object('status', 'expired');
  end if;
  if v_role is distinct from 'parent' then
    return jsonb_build_object('status', 'consent_required');
  end if;

  select * into v_ent from public.entitlements where parent_id = v_conf.user_id;
  if found and v_ent.status = 'active'
     and (v_ent.expires_at is null or v_ent.expires_at > v_now) then
    return jsonb_build_object('status', 'already_active', 'expires_at', v_ent.expires_at);
  end if;

  -- Exactly 12 calendar months from now (Postgres month math: Feb 29 -> Feb 28).
  v_expires := v_now + make_interval(months => v_code.term_months);

  update public.activation_codes
    set redeemed_at = v_now, redeemed_by = v_conf.user_id
    where id = v_code.id and redeemed_at is null;
  update public.activation_confirmations set used_at = v_now where id = v_conf.id;
  insert into public.activation_consents (code_id, parent_id, confirmation_id, method, consented_at)
    values (v_code.id, v_conf.user_id, v_conf.id, 'email_plus', v_now);

  insert into public.entitlements as e
      (parent_id, tier, seats, status, source,
       stripe_customer_id, stripe_payment_intent_id, granted_at, expires_at)
    values
      (v_conf.user_id, 'single', 1, 'active', 'code', null, null, v_now, v_expires)
  on conflict (parent_id) do update set
      tier = 'single',
      seats = 1,
      status = 'active',
      source = 'code',
      stripe_customer_id = null,
      stripe_payment_intent_id = null,
      granted_at = excluded.granted_at,
      expires_at = excluded.expires_at,
      updated_at = v_now;

  return jsonb_build_object('status', 'redeemed', 'expires_at', v_expires);
end;
$$;

-- 9. Revoke an unredeemed code (for example, an MSS order that was cancelled).
--    A pending confirmation for it stops working (confirm answers 'revoked').
--    A code that was already redeemed stays redeemed; ending that license is a
--    separate, manual entitlement change.
create or replace function public.revoke_activation_code(
  p_code_hash text,
  p_reason    text default null
)
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_code public.activation_codes%rowtype;
begin
  select * into v_code from public.activation_codes
    where code_hash = p_code_hash for update;
  if not found then
    return jsonb_build_object('status', 'unknown');
  end if;
  if v_code.redeemed_at is not null then
    return jsonb_build_object('status', 'already_redeemed', 'redeemed_at', v_code.redeemed_at);
  end if;
  if v_code.revoked_at is null then
    update public.activation_codes
      set revoked_at = now(), revoked_reason = p_reason
      where id = v_code.id;
  end if;
  return jsonb_build_object('status', 'revoked');
end;
$$;

-- Functions are executable by PUBLIC by default. Only the service role may call these.
revoke all on function public.start_activation_code(uuid, text, text, text, text) from public, anon, authenticated;
revoke all on function public.cancel_activation_confirmation(text) from public, anon, authenticated;
revoke all on function public.confirm_activation_code(text, text) from public, anon, authenticated;
revoke all on function public.revoke_activation_code(text, text) from public, anon, authenticated;
grant execute on function public.start_activation_code(uuid, text, text, text, text) to service_role;
grant execute on function public.cancel_activation_confirmation(text) to service_role;
grant execute on function public.confirm_activation_code(text, text) to service_role;
grant execute on function public.revoke_activation_code(text, text) to service_role;
