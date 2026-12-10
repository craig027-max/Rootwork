# Activation codes (prepaid one-year license)

Status: built behind a database migration that is **not applied**. Until it is,
`/redeem` says "Activation codes aren’t available yet" and nothing else in the
app changes. Applying the migration and generating the first real batch each
need Craig's yes.

Why: MyScholarShop / Step Up families buy Wondral Words through their
scholarship store. They get a single-use code by email and unlock a prepaid
one-year **Single Scholar** license with no payment on our site.

## Shared spec (Wondral Words, Wondral Chemistry, Piano Surge)

Keep these rules the same in every app. Only the prefix and product differ.

| Rule | Value |
| --- | --- |
| Format | `PREFIX-XXXX-XXXX-XXXX` (Words: `WW`). 12 random characters in 3 groups of 4. |
| Alphabet | `23456789ABCDEFGHJKLMNPQRSTUVWXYZ` — 32 characters, no `0 O 1 I`. |
| Entropy | 12 × 5 bits = 60 bits from a CSPRNG (`crypto.getRandomValues`, byte % 32, unbiased). |
| Normalize | Uppercase; remove spaces and dashes (incl. en/em dashes); add the prefix if it was left off. Anything else that is not exactly prefix + 12 alphabet characters is "not recognized" without a lookup. |
| Store | Only `sha256_hex(normalized)`. Never the plaintext. |
| Use | Single use. Redeemed by a signed-in, consented grown-up account (not anonymous). |
| Grant | One Single Scholar seat for exactly 12 calendar months from the redemption time, stored server-side as `expires_at` (Postgres `now() + interval '12 months'`; Feb 29 → Feb 28). |
| End | Ends automatically at `expires_at`. No renewal, no payment method on file. |
| Already active | If the account already has an active license, the code is **not** consumed (`already_active`). |
| Optional | `redeem_by` deadline per code. Revocation of an unredeemed code. |
| Audit | `order_id`, `batch_id`, `created_at`, `redeemed_at`, `redeemed_by`, `revoked_at`, `revoked_reason`. |
| Atomic | One database transaction locks the parent's profile row and the code row, marks the code used, and upserts the entitlement. A double submit or a race redeems once. |
| Slow-down | Failed attempts are logged (user id + salted sha256 of the IP). 10 failures per account or 30 per IP in 15 minutes → `rate_limited`. Each failure also waits ~400 ms. |
| Statuses | `redeemed`, `used`, `expired`, `revoked`, `unknown`, `already_active`, `consent_required`, `unauthenticated`, `rate_limited`, `unavailable`, `error`. |

Reference implementation: `src/core/activationCode.ts` (format, normalize,
hash, expiry math, decision order) and the SQL function below (the authority).

## How it plugs into Words

- **Entitlement:** a redeemed code writes the normal `public.entitlements` row
  (`tier 'single'`, `seats 1`, `status 'active'`, new `source 'code'`,
  `expires_at` = redemption + 12 months). The existing
  `isEntitlementActive` check already stops at `expires_at`, so nothing forks.
  A later Stripe purchase (after expiry) overwrites the row as usual.
- **Server:** `POST /api/codes/redeem` (`functions/api/codes/redeem.ts`)
  verifies the Supabase token, hashes the code, and calls
  `public.redeem_activation_code` with the service role — the same pattern as
  the checkout function. Missing env or a database without the migration
  answers 503 `unavailable`.
- **Page:** `/redeem` (`src/ui/Redeem.tsx`) is behind the grown-up gate and
  linked only from the grown-up area ("Have a code?" on Parent account and the
  plan). A signed-out grown-up can type the code; it is kept in this tab
  (sessionStorage) through sign-in and consent and filled back in. The success
  message shows the end date in the reader's time zone.
- **Kid screens:** no link, price, or buy button is added.

## Database

Migration: `supabase/migrations/20261210000001_activation_codes.sql`

- `activation_codes` and `activation_code_attempts`: RLS on, no policies,
  all grants revoked from `anon`/`authenticated` (service role only).
- `redeem_activation_code(p_user_id, p_code_hash, p_ip_hash)` and
  `revoke_activation_code(p_code_hash, p_reason)`: execute revoked from
  `public`/`anon`/`authenticated`, granted to `service_role`.
- `entitlements.source` check gains `'code'`.

Merging to `main` does **not** apply it (no GitHub Actions, no Supabase GitHub
integration or branches; migrations are applied by hand). To apply, after
Craig's yes, from the repo root:

```
supabase link --project-ref ivbchwfmrrfkyqpdcerh
supabase db push
```

(or paste the file into the Supabase SQL Editor). Applying it turns redemption
on for the live site immediately.

## Generating a batch (after the migration is applied, with Craig's yes)

```
SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
  node scripts/codes/generate.mjs --order MSS-12345 --count 25 \
  --project-ref ivbchwfmrrfkyqpdcerh [--redeem-by 2027-06-30] [--out ./codes-MSS-12345.csv]
```

- Node 22.18 or newer. `--dry-run` checks the arguments and stores nothing.
- `--project-ref` must match `SUPABASE_URL`, so it cannot hit the wrong project.
- Up to 1000 codes per run. Each run gets a `batch_id`.
- `--redeem-by YYYY-MM-DD` means the end of that day, UTC.
- Hashes go to Supabase. The plaintext goes **once** to a local CSV (mode 600):
  `order_id,code,redeem_by,license`. If the insert fails the CSV is deleted.
- **It never sends email.** A person emails each code to the family's primary
  Step Up address, then deletes the CSV.

## Revoking a code

Service role / SQL Editor, with the normalized code's hash:

```
select public.revoke_activation_code(encode(sha256('WW7KQ3MZ9TPXRA'::bytea), 'hex'), 'order cancelled');
```

A code that was already redeemed stays redeemed (`already_redeemed`); ending
that family's license is a separate, manual entitlement change.

## Tests

- `src/core/activationCode.test.ts`: alphabet, format, normalization, sha256, expiry math.
- `functions/api/codes/redeem.test.ts`: every redeem status, the race, entitlement stopping at `expires_at`, no plaintext or raw IP past the handler.
- `src/ui/redeem.test.tsx`: gate, signed-out state, messages, code kept through sign-in and consent.
- `scripts/codes/generate.test.ts`: batch, CSV, project-ref guard, cleanup on failure.
- The SQL was also run against a scratch Postgres 17 (PGlite) with all repo migrations: redeemed / used / expired / revoked / unknown / already_active / consent_required / rate_limited, 12-month expiry, privilege checks, and single redemption under concurrent calls.
