# Activation codes (prepaid one-year license)

Status: built behind a database migration that is **not applied**. Until it is
applied and email is set up, `/redeem` says "Activation codes aren’t available
yet" and nothing else in the app changes. Applying the migration, setting up
email, and generating the first real batch each need Craig's yes.

Why: MyScholarShop / Step Up families buy Wondral Words through their
scholarship store. They get a single-use code by email and unlock a prepaid
one-year **Single Scholar** license with no payment on our site. Because no card
is charged, the parental consent a card would give is replaced by **email-plus**:
the grown-up must prove control of the order's email before the seat is granted.

## Shared spec (Wondral Words, Wondral Chemistry, Piano Surge)

Keep these rules the same in every app. Only the prefix and product differ.

| Rule | Value |
| --- | --- |
| Format | `PREFIX-XXXX-XXXX-XXXX` (Words: `WW`). 12 random characters in 3 groups of 4. |
| Alphabet | `23456789ABCDEFGHJKLMNPQRSTUVWXYZ` — 32 characters, no `0 O 1 I`. |
| Entropy | 12 × 5 bits = 60 bits from a CSPRNG (`crypto.getRandomValues`, byte % 32, unbiased). |
| Normalize (code) | Uppercase; remove spaces and dashes (incl. en/em dashes); add the prefix if it was left off. Anything else that is not exactly prefix + 12 alphabet characters is "not recognized" without a lookup. |
| Normalize (email) | Trim and lowercase. Nothing else (no Gmail dot or plus folding). |
| Store | Only `code_hash = sha256_hex(normalized code)` and `email_hash = sha256_hex('ww-email:' + code_hash + ':' + normalized email)`. Never the plaintext code, email or token. |
| Tie to the order | Each code carries the hash of the family's primary Step Up email for its order. |
| Two steps | **Start:** a signed-in, consented grown-up types code + email. A wrong email is "That email doesn't match this code's order" and counts as a failed attempt. A right one emails a link. **Confirm:** opening the link grants the seat. |
| Confirmation link | 256 random bits (base64url, 43 characters), single use, **24 hours**. Only its sha256 is stored. Sent only to the address the family typed, which matched the order's. Plain-text email, no tracking, no code in it. |
| Pending is not used | A pending confirmation does not consume the code and grants nothing. It *holds* the code for the account that started it until the link is used or expires. Another account gets "in progress". The same account can ask again after 1 minute; the new link replaces the old one. |
| Who gets the seat | The account that **started** the confirmation, never whoever opens the link. Opening the link needs no sign-in (the token is the proof), so it works from a phone. |
| Grant | One Single Scholar seat for exactly 12 calendar months from the **confirmation** time, stored server-side as `expires_at` (Postgres `now() + interval '12 months'`; Feb 29 → Feb 28). |
| End | Ends automatically at `expires_at`. No renewal, no payment method. |
| Consent record | One row per redeemed code, written in the same transaction as the seat: the code, the account, the confirmation, `method = 'email_plus'`, and `consented_at`. |
| Already active | If the account already has an active license, nothing is held or consumed (`already_active`). |
| Redeem-by | **Default: issue date + 12 months** (the same month math). `--redeem-by` overrides it. Checked at start and again at confirm. |
| Optional | Revocation of an unredeemed code (a pending link then answers `revoked`). |
| Audit | `order_id`, `batch_id`, `created_at`, `redeemed_at`, `redeemed_by`, `revoked_at`, `revoked_reason`. |
| Atomic | One transaction locks the parent's profile row, the code row and the confirmation row (always in that order), marks the code used, records the consent, and upserts the entitlement. Double submits and races grant once. |
| Slow-down | Failed attempts (unknown code, wrong email, used, revoked, expired, held by another account, unknown link) are logged with the user id and a salted sha256 of the IP. 10 failures per account or 30 per IP in 15 minutes → `rate_limited`. Each failure also waits ~400 ms. Log rows are deleted after 7 days. |
| Statuses | start: `pending`, `email_mismatch`, `email_invalid`, `email_failed`, `in_progress`, `used`, `expired`, `revoked`, `unknown`, `already_active`, `consent_required`, `unauthenticated`, `rate_limited`, `unavailable`, `error`. confirm: `redeemed`, `link_invalid`, `link_used`, `link_expired`, plus `used`, `revoked`, `expired`, `already_active`, `rate_limited`, `unavailable`, `error`. |

Reference implementation: `src/core/activationCode.ts` (format, normalize, hashes,
expiry math, `decideStart` / `decideConfirm` mirroring the SQL) and the SQL
functions below (the authority).

### Why hashes, and why not store the email

The minimum needed is *to check that the typed email is the order's email*. The
family types the email again at redemption and we send the link to what they
typed, so we never need to read the stored email back. So we store only a hash.
It is salted per code (it includes `code_hash`), so the same address on two
codes looks different, and the table cannot be read as an email list. A person
who already has the whole database *and* a guess at an address can still test
the guess, which is why the table is service-role only. If a later feature must
send mail to the stored address (for example "your license ends soon"), that
needs the plaintext and a new decision.

## How it plugs into Words

- **Entitlement:** a confirmed code writes the normal `public.entitlements` row
  (`tier 'single'`, `seats 1`, `status 'active'`, new `source 'code'`,
  `expires_at` = confirmation + 12 months). The existing
  `isEntitlementActive` check already stops at `expires_at`, so nothing forks.
- **Server** (Pages Functions, service role, same pattern as checkout):
  - `POST /api/codes/start` `{ code, email }` with the parent's bearer token →
    `start_activation_code`, then sends the email. Needs the mail settings below.
  - `POST /api/codes/confirm` `{ token }` → `confirm_activation_code`.
  - Missing env, no email provider, or a database without the migration answers
    503 `unavailable`.
- **Page:** `/redeem` is behind the grown-up gate and linked only from the
  grown-up area ("Have a code?"). States: signed out (code and email are kept
  through sign-in and consent), "Check your email", link expired / used /
  not recognized, confirmed (end date in the reader's time zone), and the
  plain messages for wrong email, used, expired or revoked, not recognized,
  in progress, too many tries, and "not available yet". The emailed link is
  `/redeem?confirm=<token>`; the page reads it once and removes it from the
  address bar.
- **Kid screens:** no link, price, or buy button is added.

## The email

- **Provider finding:** the app had no way to send email. Supabase Auth sends only
  its own sign-up and password emails and cannot send an arbitrary message, and
  no Resend, Postmark or SMTP setting exists in the repo or the Cloudflare
  Production variables.
- **Built:** `functions/api/codes/mailer.ts`, one `Mailer` interface with one
  implementation using Resend's HTTPS API (no SDK). With no settings the mailer
  is `null` and everything answers "not available yet". Tests use a mock; no real
  email is sent in tests or in CI.
- **To turn it on (Craig):**
  1. Create a Resend account and verify the sending domain `thompsoneducationapps.com`
     (add the SPF and DKIM DNS records Resend shows).
  2. Add two Cloudflare Pages Production variables (names only here):
     `RESEND_API_KEY` (Secret) and `EMAIL_FROM`, for example
     `Wondral Words <support@thompsoneducationapps.com>`.
  3. Redeploy. Any other provider works by replacing `mailerFromEnv`.
- **What the email says** (plain text, sent to the order email only):

  > Subject: Confirm your Wondral Words activation code
  >
  > Someone asked to use a Wondral Words activation code with this email address.
  > To finish, open this link within 24 hours: `https://words.wondral.app/redeem?confirm=…`
  > The link works once. Until you open it, the code is not used. Opening it
  > unlocks Single Scholar for one year on the Wondral Words account that entered
  > the code. It ends on its own. Nothing renews, and no payment is needed.
  > If you did not ask for this, ignore this email and nothing will happen.
  > Questions? Write to support@thompsoneducationapps.com.

## Database

Migration: `supabase/migrations/20261210000001_activation_codes.sql`

- `activation_codes`, `activation_confirmations`, `activation_consents`,
  `activation_code_attempts`: RLS on, no policies, all grants revoked from
  `anon`/`authenticated` (service role only).
- `start_activation_code`, `confirm_activation_code`,
  `cancel_activation_confirmation`, `revoke_activation_code`: execute revoked
  from `public`/`anon`/`authenticated`, granted to `service_role`.
- `entitlements.source` check gains `'code'`.

Merging to `main` does **not** apply it (no GitHub Actions, no Supabase GitHub
integration or branches; migrations are applied by hand). To apply, after
Craig's yes, from the repo root:

```
supabase link --project-ref ivbchwfmrrfkyqpdcerh
supabase db push
```

(or paste the file into the Supabase SQL Editor). Applying it turns redemption
on for the live site as soon as email is set up.

## Generating a batch (after the migration is applied, with Craig's yes)

Input is one row per family: the order id and the family's **primary Step Up
email**. Either a CSV with a header row containing `order_id` and `email`
(other columns are ignored):

```
order_id,email
MSS-12345,family.one@example.com
MSS-12345,family.two@example.com
```

or one email per line for a single order (`#` comments allowed).

```
SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
  node scripts/codes/generate.mjs --input families.csv \
  --project-ref ivbchwfmrrfkyqpdcerh [--redeem-by 2027-06-30] [--out ./codes.csv]

node scripts/codes/generate.mjs --order MSS-12345 --emails emails.txt --project-ref ivbchwfmrrfkyqpdcerh
```

- Node 22.18 or newer. `--dry-run` checks the input and stores nothing (it needs
  no database settings). `--count N` is an optional check against the row count.
- `--project-ref` must match `SUPABASE_URL`, so it cannot hit the wrong project.
- Up to 1000 codes per run. Each run gets a `batch_id`.
- **Redeem-by defaults to the issue date + 12 months.** `--redeem-by YYYY-MM-DD`
  overrides it (end of that day, UTC).
- Hashes go to Supabase. The plaintext goes **once** to a local CSV (mode 600):
  `order_id,email,code,redeem_by,license`. It holds emails, so treat it as
  personal data. If the insert fails the CSV is deleted.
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

- `src/core/activationCode.test.ts`: alphabet, format, normalization, hashes, expiry and default redeem-by math, the start/confirm decision order.
- `functions/api/codes/codes.test.ts`: email match and mismatch, link success, expired or reused link, no seat before confirmation, the race between two accounts, the consent record, no plaintext past the handler, the mailer (mocked; nothing is sent).
- `src/ui/redeem.test.tsx`: gate, signed-out state, every message, "check your email", the emailed link states, code and email kept through sign-in and consent.
- `scripts/codes/generate.test.ts`: input parsing, batch, CSV, default redeem-by, project-ref guard, cleanup on failure.
- The SQL was also run against a scratch Postgres 17 (PGlite) with all repo migrations: every status, pending holds the code, the second account is refused, old and expired links, one seat and one consent under concurrent opens, 12-month expiry, and privilege checks.
