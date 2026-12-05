# Go-live checklist — Wondral Words checkout

Stripe is not set up. Checkout is **off** until both flags are the string `true`:

- Browser build: `VITE_CHECKOUT_ENABLED=true`
- Pages Function: `CHECKOUT_ENABLED=true`

With either flag omitted, the parent paywall says “Purchases aren’t open yet” and has no buy button, and `startCheckout` plus `/api/stripe/create-checkout-session` refuse.

The only plan is **Single Scholar, $49 for one year, one student**. The code for that amount lives in `src/core/singleScholar.ts`. Checkout loads `STRIPE_PRICE_SINGLE` and refuses it unless the Stripe Price is active, one-time, `usd`, and **4900** cents. Paid plans are nonrefundable. Access ends automatically after that year. There is no renewal and no Family plan.

Do these in order. Do not flip the flags until a real test-mode purchase works. Nothing in this list creates a live price or uses a live key.

1. **Stripe account.** Craig creates the Stripe account himself, under the legal entity **Thompson Education Apps LLC**, and completes business verification. In Business details, set the public statement descriptor to **WONDRAL WORDS**.
   - [ ] Craig: create the account and finish verification. The agent cannot do this.

2. **One price.** In the Stripe Dashboard, turn **Test mode** on. Product catalog → Add product.
   - Name: **Wondral Words**
   - Description: “Wondral Words — 1-year single-student educational software subscription.”
   - Price: **$49.00 USD**, **One time** (not recurring). Do not add a second price.
   - Copy the price id (`price_…`). That id is test-mode only.
   - [x] Code: Single Scholar is the only plan, and checkout refuses any other Price.
   - [ ] Craig: create that test-mode Price and keep the `price_…` id for step 4.

3. **Card statement descriptor.** This Checkout session accepts cards only. Stripe returns an error if `payment_intent_data.statement_descriptor` is set on a card charge, so the code sends `statement_descriptor_suffix` = `WONDRAL WORDS` (12 characters; the checker rejects anything outside 5–22 characters or containing `< > \ ' " *`). On a card statement that suffix is joined to the dashboard prefix with a `*`, and the whole line must be 22 characters or fewer. Set the shortened descriptor (prefix) to `WW`, which shows as `WW*WONDRAL WORDS`.
   - [x] Code: sessions send the suffix and do not send `statement_descriptor`.
   - [ ] Craig: in Stripe test mode, Settings → Public details, set the shortened descriptor to `WW`.

4. **Cloudflare Pages secrets** (Production, and Preview if you test there). Mark the secret keys as Secret. Leave both checkout flags **unset**.
   - `STRIPE_SECRET_KEY` — `sk_test_…` only, until a later decision to go live
   - `STRIPE_PRICE_SINGLE` — the test-mode price id from step 2
   - `STRIPE_WEBHOOK_SECRET` — the `whsec_…` from step 5
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (these are baked into the browser build)
   - [x] Code: `create-checkout-session` and the webhook refuse a secret key that does not start with `sk_test_`. They do not call Stripe with any other key. With the checkout flag off, the session endpoint still returns `checkout_disabled` even if a live key is present.
   - [ ] Craig: set those secrets. Do **not** set `CHECKOUT_ENABLED` or `VITE_CHECKOUT_ENABLED`. Use an `sk_test_` key only.

5. **Webhook.** In Stripe test mode, Developers → Webhooks → Add endpoint.
   - URL: `https://words.wondral.app/api/stripe/webhook`
   - Events: `checkout.session.completed`, `charge.refunded`, `charge.dispute.created`
   - Copy the `whsec_…` signing secret into `STRIPE_WEBHOOK_SECRET`.
   - The handler checks the signature with Web Crypto and refuses a secret that does not start with `whsec_`. It claims `stripe_events.event_id` first, so a retry is an ack and not a second grant. A paid session also writes one `receipts` row. A full refund or a dispute sets the entitlement to `refunded`.
   - [x] Code: signature check, idempotent claim, grant, receipt insert, refund and dispute revoke. Covered with mocks, including one test that uses Stripe’s real signing code.
   - [x] Code: a signed event with `livemode: true` is acknowledged and does not grant access, read the card, or write a receipt.
   - [ ] Craig: add the test-mode endpoint and save the signing secret. The product is nonrefundable; those last two events only matter if a charge is refunded or disputed in the Stripe dashboard, so access ends with the money.

6. **Supabase.** Apply `supabase/migrations/` to the Wondral Words project, including `entitlements`, `stripe_events`, and `receipts` (`20261122000001_receipts.sql`). Confirm a parent can read their own entitlement and their own receipt, can set only `student_name` on a receipt, and cannot insert either table.
   - [x] Code: migrations are in the repo. Receipts have no address and no EIN column.
   - [ ] Craig: `supabase link` to the Wondral Words project, then `supabase db push` (or paste the SQL files in order). This has not been applied from here — there are no project credentials in this environment.

7. **Receipts.** A paid Checkout session stores receipt number, amount, discount, tax, fee, card brand, and last 4. The parent dashboard (behind the grown-up gate) shows that receipt and downloads a one-page PDF. The student name is optional and is the only field a parent can edit. Seller line is Thompson Education Apps LLC. Support is support@thompsoneducationapps.com, the same address as /support. No mailing address and no EIN.
   - [x] Code: webhook insert, parent screen, PDF download, tests. The PDF uses WinAnsi so the item’s dash draws. On a phone the lines stack instead of running off the screen, and the receipt buttons stay at least 44px.
   - [x] Code: after Checkout, the parent screen keeps looking for that row and shows it when the webhook writes it. Until then it says the receipt will show here, with no price and no card. The grown-up gate still covers it. Checked on a real screen with a test-mode receipt row (Visa, last 4 4242, $49.00). That check did not call Stripe.
   - [ ] Craig: a receipt from a real test purchase shows only after step 6 is applied and step 9 writes a row. Purchases made before the migration have no receipt row.

8. **Flags.** Leave them off.
   - [x] `CHECKOUT_ENABLED` and `VITE_CHECKOUT_ENABLED` are still unset in `.env.example` and `.dev.vars.example`.
   - [ ] Craig: set both to the string `true` only after step 9 passes, then redeploy so the browser bundle picks up the Vite flag.

9. **Test mode, end to end.** Sign in as a parent, pass the grown-up check, choose Single Scholar, pay with Stripe’s test card `4242 4242 4242 4242` (any future expiry, any CVC, any postal code), and confirm the entitlement row is `tier=single`, `seats=1`, `status=active`, with `expires_at` one year out. Open the parent dashboard and confirm the receipt shows $49.00, Visa, and last 4 `4242`. Confirm a kid still cannot see a price or a buy button — the receipt sits behind the same grown-up gate as the paywall.
   - [x] Code path, with mocks (no test key is available here): create session → `checkout.session.completed` → entitlement + receipt on the parent screen and in the PDF. A second delivery does not write a second row. A full refund sets `status=refunded`. After Checkout returns, the app opens the gated parent dashboard even when the webhook has not written the row yet. Until the row exists the screen says the receipt will show here, with no price and no card.
   - [x] Real Stripe signing, still no call to Stripe: a signed test-mode `checkout.session.completed` plus a local stand-in for the Visa `4242` charge writes one entitlement (`tier=single`, `seats=1`, `status=active`, about one year out) and one receipt ($49.00, Visa, last 4 `4242`). A second delivery does not write a second row. That stand-in did not contact `api.stripe.com` and did not create a price.
   - [x] Pages Functions on the live site, flags still off: `POST https://words.wondral.app/api/stripe/create-checkout-session` returned 403 `checkout_disabled`. `POST https://words.wondral.app/api/stripe/webhook` returned 400 `missing stripe-signature`. The same functions, run in the local Workers runtime with the flag off, returned the same `checkout_disabled`. With the flag on only in that local runtime, a live secret key returned `stripe_error` from checkout and `test mode key required` from the webhook, and did not call Stripe. This check did not create a price and did not charge a card.
   - [x] Screen: opening `/?checkout=success` shows the grown-up gate and “Payment received,” with no price and no buy button. After a correct sum, the parent screen says the receipt will show here, still with no price and no card. The receipt component, filled with the row that signed test writes, shows Thompson Education Apps LLC, $49.00, Visa, and last 4 `4242`. Its buttons stay at least 44px. That screen did not call Stripe.
   - [ ] Craig: run that same path on `words.wondral.app` with the test-mode secrets and the card `4242`. The agent did not call Stripe.

10. **Privacy and Terms.** Re-read both pages on `words.wondral.app` against what the app actually stores and charges. The public refund page stays unmerged until Craig accepts its wording.
    - [ ] Craig: re-read Privacy and Terms on the live site.
    - [x] Refund page was not edited and was not merged.

11. **Kids category.** This is a website, not an app-store listing. Before any store work later, review the kids-category rules. Do not add a store listing, a native wrapper, or in-app purchase as part of turning this flag on.
   - [x] No store listing, wrapper, or catalog added.
   - [ ] Craig: revisit only if a store listing is ever proposed. Not part of turning checkout on.

12. **Upgrade return.** A grown-up who taps Go Premium, then still has to sign in or give consent, comes back to the Single Scholar paywall. The paywall stays behind the grown-up gate. With the checkout flags off it still says purchases aren’t open and shows no buy button. Back to learning, the logo, and sign-out drop the request. A plain Sign in does not open the paywall. The test-mode price id stays in `STRIPE_PRICE_SINGLE` (no live price id is hard-coded). The webhook, Pages Functions, and the on-screen receipt from a mocked test purchase were already in the repo.
   - [x] Code and a screen test. Checkout flags stay unset.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

13. **Paywall and onboarding.** From the first launch, For grown-ups goes through the grown-up check and then to the Single Scholar plan. The plan lists four steps: the check (done), this plan (now), checkout, and unlocked. With the checkout flags off, checkout says it is not open yet and there is still no buy button. Sign in on that screen is a plain sign-in. It does not come back to the plan. Parent account is one step away, and Go Premium from there still returns after the account and consent. When purchases are open, the plan button starts checkout only after the account and consent exist. A new parent creates the account first. After a purchase, the parent dashboard says the account is unlocked and to add the one student. A paid parent’s For grown-ups door opens the learners, not the plan. Grown-up gates and 44px controls stay. The $49 amount, both checkout flags, and the Privacy and Terms pages stay as they are.
   - [x] Code and a screen test. Checkout flags stay unset. The open-checkout button was checked with a mock. That check did not call Stripe.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

## Still only Craig

The code steps above are done, including the parent path from the first launch through the plan to an unlocked learner. Checkout stays off. This environment has no Stripe account, no test price id, and no Supabase project credentials, so none of these were done from here:

- Create the Stripe account (step 1) and the test-mode $49 one-time Price (step 2). Put that `price_…` id in `STRIPE_PRICE_SINGLE`.
- Set the shortened statement descriptor to `WW` (step 3).
- Set the Pages secrets in step 4. Leave `CHECKOUT_ENABLED` and `VITE_CHECKOUT_ENABLED` unset.
- Add the test-mode webhook endpoint and save `whsec_…` (step 5).
- Apply `supabase/migrations/` to the Wondral Words project (step 6).
- After a real test-card purchase works on `words.wondral.app` (step 9), set both flags to the string `true` and redeploy (step 8).
- Re-read Privacy and Terms on the live site (step 10).
- A live secret key and a livemode webhook are refused by the code. Turning the two checkout flags on still waits on the steps above.
