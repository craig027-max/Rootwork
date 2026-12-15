# Go-live checklist — Wondral Words checkout

Checkout is **off** until both flags are the string `true`:

- Browser build: `VITE_CHECKOUT_ENABLED=true`
- Pages Function: `CHECKOUT_ENABLED=true`

The test-mode sandbox is in use. No live price was created, and the live account was not opened from here.

With either flag omitted, the parent paywall says “Purchases aren’t open yet” and has no buy button, and `startCheckout` plus `/api/stripe/create-checkout-session` refuse.

The only plan is **Single Scholar, $49 for one year, one student**. The code for that amount lives in `src/core/singleScholar.ts`. Checkout loads `STRIPE_PRICE_SINGLE` and refuses it unless the Stripe Price is active, one-time, `usd`, and **4900** cents. Paid plans are nonrefundable. Access ends automatically after that year. There is no renewal and no Family plan.

Do these in order. A test-mode card purchase now works with the flags still off. Do not flip the flags until the statement line in step 3 is `WW*WONDRAL WORDS`. Nothing in this list creates a live price or uses a live key.

1. **Stripe account.** Craig creates the Stripe account himself, under the legal entity **Thompson Education Apps LLC**, and completes business verification. In Business details, set the public statement descriptor to **WONDRAL WORDS**.
   - [ ] Craig: the live account under Thompson Education Apps LLC, and business verification. A test-mode sandbox named “Wondral Words sandbox” is already in use for the steps below. The live account was not opened from here.

2. **One price.** In the Stripe Dashboard, turn **Test mode** on. Product catalog → Add product.
   - Name: **Wondral Words**
   - Description: “Wondral Words — 1-year single-student educational software subscription.”
   - Price: **$49.00 USD**, **One time** (not recurring). Do not add a second price.
   - Copy the price id (`price_…`). That id is test-mode only.
   - [x] Code: Single Scholar is the only plan, and checkout refuses any other Price.
   - [x] Sandbox, test mode only: one product **Wondral Words** with that description, and one price `price_1Uj5oAGZCP9Bn4JzHSt9BcEs` — active, one-time, usd, **4900** cents. No second price. No live price was created. The Dec 5 in-app Checkout session charged this amount, so `STRIPE_PRICE_SINGLE` is this price.

3. **Card statement descriptor.** This Checkout session accepts cards only. Stripe returns an error if `payment_intent_data.statement_descriptor` is set on a card charge, so the code sends `statement_descriptor_suffix` = `WONDRAL WORDS` (12 characters; the checker rejects anything outside 5–22 characters or containing `< > \ ' " *`). On a card statement that suffix is joined to the dashboard prefix with a `*`, and the whole line must be 22 characters or fewer. Set the shortened descriptor (prefix) to `WW`, which shows as `WW*WONDRAL WORDS`.
   - [x] Code: sessions send the suffix and do not send `statement_descriptor`.
   - [ ] Craig: in the sandbox, Settings → Public details, set the shortened descriptor to `WW`.
   - The prefix is still empty. The sandbox static descriptor is `WONDRAL WORDS SANDBOX`. A Visa 4242 test charge on Dec 6 showed `WONDRAL WO* WONDRAL WO` (prefix plus suffix, cut to 22 characters). An earlier test charge showed `STRIPE* WONDRAL WORDS`. Neither line is `WW*WONDRAL WORDS`. The account-update API was not available from here, so this was not changed.

4. **Cloudflare Pages secrets** (Production, and Preview if you test there). Mark the secret keys as Secret. Leave both checkout flags **unset**.
   - `STRIPE_SECRET_KEY` — `sk_test_…` only, until a later decision to go live
   - `STRIPE_PRICE_SINGLE` — the test-mode price id from step 2
   - `STRIPE_WEBHOOK_SECRET` — the `whsec_…` from step 5
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (these are baked into the browser build)
   - [x] Code: `create-checkout-session` and the webhook refuse a secret key that does not start with `sk_test_`. They do not call Stripe with any other key. With the checkout flag off, the session endpoint still returns `checkout_disabled` even if a live key is present.
   - [x] The live site already has them, and the values were not read from here. A webhook POST with a bad signature returns `signature verification failed`, which means a `whsec_` secret is set and the key passed the `sk_test_` check. `POST /api/stripe/create-checkout-session` still returns 403 `checkout_disabled`. Webhook writes landed in the wondral-words Supabase project. Both checkout flags stay unset.

5. **Webhook.** In Stripe test mode, Developers → Webhooks → Add endpoint.
   - URL: `https://words.wondral.app/api/stripe/webhook`
   - Events: `checkout.session.completed`, `charge.refunded`, `charge.dispute.created`
   - Copy the `whsec_…` signing secret into `STRIPE_WEBHOOK_SECRET`.
   - The handler checks the signature with Web Crypto and refuses a secret that does not start with `whsec_`. It claims `stripe_events.event_id` first, so a retry is an ack and not a second grant. A paid session also writes one `receipts` row. A full refund or a dispute sets the entitlement to `refunded`.
   - [x] Code: signature check, idempotent claim, grant, receipt insert, refund and dispute revoke. Covered with mocks, including one test that uses Stripe’s real signing code. A retry of the same charge does not move the year. A full refund or dispute is remembered by payment intent, including when it arrives before the grant, so a later `checkout.session.completed` cannot turn that charge back on. A partial refund still keeps access. An expanded payment-intent object is read the same as an id string.
   - [x] Code: a signed event with `livemode: true` is acknowledged and does not grant access, read the card, or write a receipt.
   - [x] The test-mode endpoint is `https://words.wondral.app/api/stripe/webhook` with those three events. A real `checkout.session.completed` on Dec 6 was signed, claimed once, and wrote one entitlement and one receipt. A second delivery did not write a second row. Refund and dispute were not fired against that charge — it stays active. The product is nonrefundable; those events only matter if a charge is refunded or disputed in the Stripe dashboard. The late-refund case is covered by the purchase-path test, not by refunding `WW-XFEA-AAZW`.

6. **Supabase.** Apply `supabase/migrations/` to the Wondral Words project, including `entitlements`, `stripe_events`, and `receipts` (`20261122000001_receipts.sql`). Confirm a parent can read their own entitlement and their own receipt, can set only `student_name` on a receipt, and cannot insert either table.
   - [x] Code: migrations are in the repo. Receipts have no address and no EIN column.
   - [x] Applied on the wondral-words project, including `entitlements`, `stripe_events`, and `receipts`. An insert into `entitlements` as `anon` is rejected by row level security. Parents still have no insert policy on entitlements or receipts.
   - [x] `20261207030631_stripe_event_payment_intent.sql` adds nullable `stripe_events.payment_intent_id` on the wondral-words project. No new client policy. It does not change prices or flags.

7. **Receipts.** A paid Checkout session stores receipt number, amount, discount, tax, fee, card brand, and last 4. The parent dashboard (behind the grown-up gate) shows that receipt and downloads a one-page PDF. The student name is optional and is the only field a parent can edit. Seller line is Thompson Education Apps LLC. Support is support@thompsoneducationapps.com, the same address as /support. No mailing address and no EIN.
   - [x] Code: webhook insert, parent screen, PDF download, tests. The PDF uses WinAnsi so the item’s dash draws. On a phone the lines stack instead of running off the screen, and the receipt buttons stay at least 44px.
   - [x] Code: after Checkout, the parent screen keeps looking for that row and shows it when the webhook writes it. Until then it says the receipt will show here, with no price and no card. The grown-up gate still covers it. Checked on a real screen with a test-mode receipt row (Visa, last 4 4242, $49.00). That check did not call Stripe.
   - [x] Receipt `WW-XFEA-AAZW` from the Dec 6 test purchase renders on the parent dashboard at `words.wondral.app`, behind the grown-up gate: Thompson Education Apps LLC, $49.00, Visa ****4242, term 12/06/2026 to 12/06/2027, support@thompsoneducationapps.com. Download PDF is 48px tall and Save student name is 48px tall. Back to learning returns to Home with no receipt, no price, and no buy button. The grown-up gate still covers the receipt. Before the check, Home shows neither a price nor a buy button.

8. **Flags.** Leave them off.
   - [x] `CHECKOUT_ENABLED` and `VITE_CHECKOUT_ENABLED` are still unset in `.env.example` and `.dev.vars.example`.
   - [ ] Craig: set both to the string `true` only after step 3 shows `WW*WONDRAL WORDS`, then redeploy so the browser bundle picks up the Vite flag. Step 9’s test charge already granted access with the flags off. Leave the flags unset until that decision.

9. **Test mode, end to end.** Sign in as a parent, pass the grown-up check, choose Single Scholar, pay with Stripe’s test card `4242 4242 4242 4242` (any future expiry, any CVC, any postal code), and confirm the entitlement row is `tier=single`, `seats=1`, `status=active`, with `expires_at` one year out. Open the parent dashboard and confirm the receipt shows $49.00, Visa, and last 4 `4242`. Confirm a kid still cannot see a price or a buy button — the receipt sits behind the same grown-up gate as the paywall.
   - [x] Code path, with mocks (no test key is available here): create session → `checkout.session.completed` → entitlement + receipt on the parent screen and in the PDF. A second delivery does not write a second row. A full refund sets `status=refunded`. After Checkout returns, the app opens the gated parent dashboard even when the webhook has not written the row yet. Until the row exists the screen says the receipt will show here, with no price and no card.
   - [x] Real Stripe signing, still no call to Stripe: a signed test-mode `checkout.session.completed` plus a local stand-in for the Visa `4242` charge writes one entitlement (`tier=single`, `seats=1`, `status=active`, about one year out) and one receipt ($49.00, Visa, last 4 `4242`). A second delivery does not write a second row. That stand-in did not contact `api.stripe.com` and did not create a price.
   - [x] Pages Functions on the live site, flags still off: `POST https://words.wondral.app/api/stripe/create-checkout-session` returned 403 `checkout_disabled`. `POST https://words.wondral.app/api/stripe/webhook` returned 400 `missing stripe-signature`. The same functions, run in the local Workers runtime with the flag off, returned the same `checkout_disabled`. With the flag on only in that local runtime, a live secret key returned `stripe_error` from checkout and `test mode key required` from the webhook, and did not call Stripe. This check did not create a price and did not charge a card.
   - [x] Screen: opening `/?checkout=success` shows the grown-up gate and “Payment received,” with no price and no buy button. After a correct sum, the parent screen says the receipt will show here, still with no price and no card. The receipt component, filled with the row that signed test writes, shows Thompson Education Apps LLC, $49.00, Visa, and last 4 `4242`. Its buttons stay at least 44px. That screen did not call Stripe.
   - [x] Test mode, on the live webhook, flags still off. A Checkout Session for the sandbox price was paid with `4242 4242 4242 4242`. The webhook wrote `tier=single`, `seats=1`, `status=active`, `expires_at` one year out (2027-12-06), and receipt `WW-XFEA-AAZW` ($49.00, Visa, last 4 4242). The in-app buy button stayed hidden. A signed-out return showed the grown-up gate and “the unlock is taking longer than usual,” because that browser was not signed in as the parent yet. After sign-in and the gate, the receipt was on screen. The Dec 5 in-app purchase (same card, same amount) had a receipt and consent but no entitlement row; that row was restored to the paid charge (`active`, one year from the charge). Tonight’s webhook wrote its own entitlement and did not need a repair. No live charge was made.

10. **Privacy and Terms.** Re-read both pages on `words.wondral.app` against what the app actually stores and charges. The public refund page stays unmerged until Craig accepts its wording.
    - [ ] Craig: re-read Privacy and Terms on the live site.
    - [x] Refund page was not edited and was not merged.

11. **Kids category.** This is a website, not an app-store listing. Before any store work later, review the kids-category rules. Do not add a store listing, a native wrapper, or in-app purchase as part of turning this flag on.
   - [x] No store listing, wrapper, or catalog added.
   - [ ] Craig: revisit only if a store listing is ever proposed. Not part of turning checkout on.

12. **Upgrade return.** A grown-up who taps Go Premium, then still has to sign in or give consent, comes back to the Single Scholar paywall. The paywall stays behind the grown-up gate. With the checkout flags off it still says purchases aren’t open and shows no buy button. Back to learning, the logo, and sign-out drop the request. A plain Sign in does not open the paywall. The test-mode price id stays in `STRIPE_PRICE_SINGLE` (no live price id is hard-coded). The webhook, Pages Functions, and the on-screen receipt from a mocked test purchase were already in the repo.
   - [x] Code and a screen test. Checkout flags stay unset.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

13. **Paywall and onboarding.** From the first launch, For grown-ups goes through the grown-up check and then to the Single Scholar plan. Step 14 puts a price-free full-set screen in front of that check. The plan lists four steps: the check (done), this plan (now), checkout, and unlocked. With the checkout flags off, checkout says it is not open yet and there is still no buy button. Sign in on that screen is a plain sign-in. It does not come back to the plan. Parent account is one step away, and Go Premium from there still returns after the account and consent. When purchases are open, the plan button starts checkout only after the account and consent exist. A new parent creates the account first. After a purchase, the parent dashboard says the account is unlocked and to add the one student. A paid parent’s For grown-ups door opens the learners, not the plan. Grown-up gates and 44px controls stay. The $49 amount, both checkout flags, and the Privacy and Terms pages stay as they are.
   - [x] Code and a screen test. Checkout flags stay unset. The open-checkout button was checked with a mock. That check did not call Stripe.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

14. **Paywall conversion.** For grown-ups opens a price-free full-set screen before the grown-up check: every root, the full Root Rush quiz, one student, one year that ends on its own. The check is next, and the price stays behind it. The plan lists the same four lines next to the $49 price. The nonrefundable sentences on that screen stay as they are. Checkout cancelled returns to the plan, still behind the check, and says there was no charge. A paid return with no parent session asks for that account after the check, then reads the entitlement. A signed-in return keeps waiting on the receipt. Already bought? is a separate sign-in from the plain Sign in: a purchase opens the learners, and an account with no purchase returns to the plan. A paid parent’s door still opens the learners. Grown-up gates and 44px controls stay. Both checkout flags stay unset.
   - [x] Code and tests. Checkout flags stay unset. No Stripe call. The Dec 6 test charge was not refunded.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

15. **Purchase screen smoke.** A signed test-mode `checkout.session.completed` writes one entitlement and one receipt, then a real screen walks the grown-up gate, that receipt, and adding the one student. No Stripe test key was available, so the Visa 4242 charge is a local stand-in. The stand-in answers only that payment-intent read and throws on any other request, so nothing called `api.stripe.com`. No price was created. Both checkout flags stay unset. The smoke page is not in the production build. Receipt `WW-XFEA-AAZW` was not changed.
   - [x] Code: the real webhook, with Stripe’s signing code. The grant is `tier=single`, `seats=1`, `status=active`, about one year out. A second delivery is `duplicate` and does not write a second row. The receipt is $49.00, Visa, last 4 4242. Until that row exists the parent screen says the receipt will show here, with no price and no card. After it exists, the same screen shows the row behind the grown-up gate. Adding one student reaches the one-student cap. Start opens Home with no price and no buy button. A paid parent’s For grown-ups door asks the check again, then returns to that student and the receipt.
   - [x] Screen, in Chrome, desktop and a 390px-wide phone: before the check the page says payment received and shows no price and no card. After the check, the parent dashboard shows Thompson Education Apps LLC, $49.00, Visa ****4242, and the receipt number the webhook wrote (`WW-QERK-MBEX` for this fixture session, not a Stripe charge). Adding Ada shows the one-student cap. Start opens Home as Ada, with For grown-ups and no price, no card, and no buy button. Buttons and inputs on that path were at least 44px at both widths. The page did not request `api.stripe.com` or `create-checkout-session`.
   - [x] Live site, flags still off, Dec 8: `POST https://words.wondral.app/api/stripe/create-checkout-session` returned 403 `checkout_disabled`. `POST https://words.wondral.app/api/stripe/webhook` returned 400 `missing stripe-signature`. Home, /privacy, /terms, and /support returned 200.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

16. **Plan on a phone and a sideways tablet.** A stranger opening the app sees that these are word roots, with no price and no meaning given away. The starter bed still says it is free. The wordmark and For grown-ups stay on screen. For grown-ups still walks the full set, then the grown-up check, then the plan. On the plan the $49 card and the next tap (Sign in, Already bought?, Parent account, Back to learning) sit above the agreement and the four steps, so a phone and a tablet in landscape show them without scrolling them off the screen. Each of those controls stays at least 44px. The refund sentences, the $49 price, and the plan name stay as they are. Both checkout flags stay unset.
   - [x] Code and a screen test at a phone (390×844 and 375×667), a tablet portrait (834×1112), and a tablet landscape (1194×834). Checkout flags stay unset. No Stripe call.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

17. **Lock to the full set.** A kid who hits a locked root, a locked Root Rush level, or a locked lesson sees Ask a grown-up. That card still has no price, no buy button, and no account form. Keep playing goes back. I’m a grown-up opens the same price-free full set as For grown-ups. The full set says how many starter roots stay free and how many the full set opens, counted from the catalog. Continue still hits the grown-up check before the plan. With the checkout flags off, the plan still says purchases aren’t open and shows no buy button. A paid account goes to the learners, still behind that check. Both buttons on the lock card stay at least 44px. Grown-up gates stay. Both checkout flags stay unset.
   - [x] Code and a screen test. Checkout flags stay unset. No Stripe call. The Dec 6 test charge was not refunded.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

20. **Send this receipt.** Steps 18 and 19 are open pull requests (#211 and #290) and are not repeated here. Behind the grown-up check, the receipt names the signed-in parent account and lets that parent email support about this purchase. The message is the receipt number plus the lines already on the receipt. Copy receipt number is there when a mail app is not. Contact stays support@thompsoneducationapps.com, the same address as /support. The student name is still the only stored field a parent can edit. The PDF is unchanged. No new price, no new refund sentence, and no Stripe call. A kid still does not see the receipt. Grown-up gates and 44px controls stay. Both checkout flags stay unset.
   - [x] Code and a screen test. Checkout flags stay unset. No Stripe call. The Dec 6 test charge was not refunded.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

21. **One student on the receipt.** Behind the grown-up check, adding the one learner offers that learner’s name on the receipt (“Use Ada on this receipt”). One tap writes it into the student name, the only field a parent can edit. A name already saved stays as it is. A name the parent has started typing stays as it is. A name the receipt cannot print is not offered, and the same name is offered once. The PDF layout is unchanged; a later download includes the name just saved, the same as typing it. No new price, no new refund sentence, and no Stripe call. A kid still does not see the receipt or that button. Grown-up gates and 44px controls stay. Both checkout flags stay unset.
   - [x] Code and a screen test. Checkout flags stay unset. No Stripe call. The Dec 6 test charge was not refunded.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on.

22. **The year already on the account.** Behind the grown-up check, the learners screen names the end day already stored on `expires_at`, on the parent’s local calendar. That is the same day a redeemed code calls “unlocked until.” An open year says it ends on its own and nothing renews, and the sentence does not show a price. It sits above the receipt. After that day, the learners screen and the plan say the year ended and the full set is locked again. The free starter roots stay free. A refund says the purchase was refunded, with no price and no card. A return from checkout that is still recording the payment does not call the old year over. The full set in front of the check still has no date and no price. This step does not change when a card grant starts or when it ends. That stays in open pull requests #211 and #290. The plan’s nonrefundable sentences, the $49 price, and the plan name stay as they are. On the plan the ended sentence sits under the next tap, so the $49 card and that tap stay where a phone and a sideways tablet already show them. Grown-up gates and 44px controls stay. Both checkout flags stay unset.
   - [x] Code and tests. Checkout flags stay unset. No Stripe call. The Dec 6 test charge was not refunded.
   - [ ] Craig: nothing new to set for this step. It does not turn checkout on, and it does not move the grant.

## Still only Craig

Checkout stays off. The test-mode price, the webhook, the Pages secrets, the Supabase migrations, one Visa 4242 purchase, and the local purchase screen smoke (step 15) are in place. The plan’s next tap fits a phone and a sideways tablet (step 16). A lock now opens the price-free full set, and the check still hides the price (step 17). From the receipt, a parent can email support about this purchase (step 20). After the one learner is added, that name can go on the receipt in one tap (step 21). Behind the check, a parent can see the end day already stored on the account (step 22). That day is not recalculated. Steps 18 and 19 stay in open pull requests #211 and #290 because they change when a card grant starts and when it ends. #204 is already on main. The smoke did not call Stripe and did not change that purchase. These are not:

- Finish the live Stripe account under Thompson Education Apps LLC (step 1). The sandbox used here is not that legal entity. Do not create a live price.
- Set the shortened statement descriptor to `WW` (step 3). Until then a card line is `WONDRAL WO* WONDRAL WO`, not `WW*WONDRAL WORDS`.
- Set both checkout flags to the string `true` and redeploy (step 8), only when the statement line looks right. Leave them unset until that decision. The in-app buy button stays hidden while they are unset.
- Re-read Privacy and Terms on the live site (step 10).
- The throwaway parent `checkout-test-20261206@example.com` exists so the Dec 6 test charge had a profile to grant. It can be deleted when it is no longer useful. A live secret key and a livemode webhook are still refused by the code.
