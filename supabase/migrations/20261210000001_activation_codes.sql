-- Activation codes: a prepaid, single-use code that grants one year of
-- Single Scholar with no payment on our site (MyScholarShop / Step Up).
-- Apply after 20261207030631. See docs/activation-codes.md for the shared spec.
--
-- NOT auto-applied. Applying this to the production project needs Craig's yes.
--
-- Server-write boundary (same as entitlements): only the service role touches
-- these tables. RLS is on with NO policies and all grants are revoked from
-- anon/authenticated, so a client can neither read code hashes nor redeem by
-- writing rows. Redemption goes through public.redeem_activation_code, which
-- only the service role may execute (the /api/codes/redeem Pages Function).
--
-- Plaintext codes are never stored: code_hash = sha256 hex of the normalized
-- code (uppercase, dashes and spaces removed, e.g. 'WW7KQ3MZ9TPXRA').

-- 1. Entitlements learn one more source. A code-granted row is an ordinary
--    Single Scholar entitlement (tier 'single', 1 seat, status 'active') whose
--    expires_at ends access, so the existing entitlement check needs no fork.
alter table public.entitlements
  drop constraint if exists entitlements_source_check;
alter table public.entitlements
  add constraint entitlements_source_check
  check (source in ('stripe', 'pep', 'manual', 'code'));

-- 2. Codes. One row per code. Hash only.
create table if not exists public.activation_codes (
  id             uuid primary key default gen_random_uuid(),
  code_hash      text not null unique check (code_hash ~ '^[0-9a-f]{64}$'),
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
  'Prepaid single-use activation codes (sha256 of the normalized code, never '
  'plaintext). Service role only. Redeemed through redeem_activation_code.';

create index if not exists activation_codes_order_idx
  on public.activation_codes (order_id);
create index if not exists activation_codes_batch_idx
  on public.activation_codes (batch_id);

alter table public.activation_codes enable row level security;
revoke all on table public.activation_codes from public, anon, authenticated;

-- 3. Failed attempts, for slowing down guessing. Only failures are logged.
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

alter table public.activation_code_attempts enable row level security;
revoke all on table public.activation_code_attempts from public, anon, authenticated;

-- 4. Redeem. Atomic: it locks the parent's profile row (so one parent cannot
--    race two codes) and the code row (so two parents cannot race one code),
--    then marks the code used and grants the entitlement in one transaction.
--
-- Returns jsonb { status, expires_at? } where status is one of
--   redeemed | used | expired | revoked | unknown | already_active |
--   consent_required | rate_limited
-- Only 'redeemed' changes anything besides the attempt log.
create or replace function public.redeem_activation_code(
  p_user_id   uuid,
  p_code_hash text,
  p_ip_hash   text default null
)
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_now      timestamptz := now();
  v_window   interval := interval '15 minutes';
  v_role     text;
  v_code     public.activation_codes%rowtype;
  v_ent      public.entitlements%rowtype;
  v_expires  timestamptz;
  v_fail     text;
begin
  if p_user_id is null or p_code_hash is null or p_code_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('status', 'unknown');
  end if;

  -- Serialize this parent's redemptions.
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
  elsif v_code.redeemed_at is not null then
    v_fail := 'used';
  elsif v_code.revoked_at is not null then
    v_fail := 'revoked';
  elsif v_code.redeem_by is not null and v_code.redeem_by <= v_now then
    v_fail := 'expired';
  end if;

  if v_fail is not null then
    insert into public.activation_code_attempts (user_id, ip_hash, outcome)
      values (p_user_id, p_ip_hash, v_fail);
    delete from public.activation_code_attempts
      where user_id = p_user_id and attempted_at < v_now - interval '7 days';
    return jsonb_build_object('status', v_fail);
  end if;

  -- A parent who already has an active license keeps the code for later
  -- (or for someone else). Nothing is consumed.
  select * into v_ent from public.entitlements where parent_id = p_user_id;
  if found and v_ent.status = 'active'
     and (v_ent.expires_at is null or v_ent.expires_at > v_now) then
    return jsonb_build_object('status', 'already_active', 'expires_at', v_ent.expires_at);
  end if;

  -- Exactly 12 calendar months from redemption (Postgres month math: Feb 29
  -- 2028 -> Feb 28 2029). No renewal, no payment method.
  v_expires := v_now + make_interval(months => v_code.term_months);

  update public.activation_codes
    set redeemed_at = v_now, redeemed_by = p_user_id
    where id = v_code.id and redeemed_at is null;

  insert into public.entitlements as e
      (parent_id, tier, seats, status, source,
       stripe_customer_id, stripe_payment_intent_id, granted_at, expires_at)
    values
      (p_user_id, 'single', 1, 'active', 'code', null, null, v_now, v_expires)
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

comment on function public.redeem_activation_code(uuid, text, text) is
  'Atomically redeem one activation code for a consented parent. Service role only.';

-- 5. Revoke an unredeemed code (for example, an MSS order that was cancelled).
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
revoke all on function public.redeem_activation_code(uuid, text, text) from public, anon, authenticated;
revoke all on function public.revoke_activation_code(text, text) from public, anon, authenticated;
grant execute on function public.redeem_activation_code(uuid, text, text) to service_role;
grant execute on function public.revoke_activation_code(text, text) to service_role;
