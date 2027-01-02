# Wondral Words — Design guide

Practical rules for UI work in this repo. Values below come from the live token layer and app CSS, not from the archived prototype in `rootwork/`. When a screenshot and this file disagree with the CSS, the CSS wins and this file should be updated.

**Source of truth**

| Layer | Files |
|---|---|
| Tokens | `src/styles/tokens/colors.css`, `typography.css`, `spacing.css`, `motion.css`, `base.css` |
| App chrome | `src/styles/app.css`, `src/styles/quiz.css`, `src/styles/tactile.css`, `src/styles/report.css` |
| Home | `src/ui/Home.tsx`, `src/ui/home/*` |
| Scenes | `src/ui/Scene.tsx`, `src/ui/scene*.ts`, `src/ui/sceneStory.ts` |
| Grown-up split | `src/ui/ForGrownups.tsx`, `src/ui/AskGrownup.tsx`, `src/ui/ParentGate.tsx`, `src/core/parentGate.ts` |

Customer-facing brand is **Wondral Words**. Internal names (`Rootwork`, “word root”) stay in code and content.

---

## 1. Visual tokens

### Canvas and text

Dark cosmic-arcade ground. No light theme, no photography, no full-bleed stock art.

| Token | Value | Use |
|---|---|---|
| `--bg-primary` | `#08070f` | Page canvas |
| `--bg-secondary` | `#0e0c1a` | Alternating sections |
| `--bg-tertiary` | `#161330` | Nested fields |
| `--bg-card` | `#120f24` | Cards, quiz panels |
| `--bg-elevated` | `#1b1740` | Popovers, inputs, raised chips |
| `--bg-app` | `#090a14` | In-app variant |
| `--text-primary` | `#eeedf6` | Titles, answers |
| `--text-secondary` | `#9b98b6` | Body and metadata |
| `--text-muted` | `#8682ac` | Eyebrows and captions. Must stay ≥ 4.5:1 on `--bg-elevated` |
| `--text-on-bright` | `#0a0814` | Type on a jewel or gradient fill |

The app shell is `.ww-app.rw-ambient`: two soft jewel radial blooms (jade top-left, cyan bottom-right) over `--bg-primary`.

Borders are full hairlines, never a colored left stripe:

- `--border-faint`: `1px solid rgba(255,255,255,0.06)`
- `--border-default`: `1px solid rgba(255,255,255,0.09)`
- `--border-strong`: `1px solid rgba(255,255,255,0.14)`

Focus is a cyan ring: `--focus-ring` `#34d9f0` and `--ring-focus`.

### Jewel palette and `--spark-rgb`

Eight jewel identities. A learnable item keeps one jewel everywhere so color becomes memory. Theme a surface by setting three vars on the root: `--spark`, `--spark-rgb`, `--grad`. Helpers live in `src/ui/components/styleVars.ts` (`jewelVars`, `paletteVars`).

| Jewel | Spark | RGB | Typical job |
|---|---|---|---|
| Jade | `#34e0a6` | `52,224,166` | Default brand, Starter |
| Cyan | `#34d9f0` | `52,217,240` | Builder, Hear control |
| Cobalt | `#6aa0ff` | `106,160,255` | Scholar |
| Violet | `#b18cff` | `177,140,255` | Master |
| Magenta | `#f57ad0` | `245,122,208` | AI Level |
| Coral | `#ff8a6b` | `255,138,107` | Heat, streak risk |
| Amber | `#ffce4d` | `255,206,77` | Light, Remember |
| Lime | `#b6e84a` | `182,232,74` | Nature |

Each jewel also has `--jewel-<name>-grad`, a 3-stop 135° fill.

**Home mode tiles** (`src/ui/home/menu.ts`):

- Daily Challenge: `gold` (amber spark)
- Root Rush: `fire` (coral spark)

**Tiers** (`TIER_META` + `--tier-1` … `--tier-5`):

| Tier | Name | Jewel |
|---|---|---|
| 1 | Starter | Jade (`green`) |
| 2 | Builder | Cyan |
| 3 | Scholar | Cobalt (`earth`) |
| 4 | Master | Violet |
| 5 | AI Level | Magenta (`rose`) |

**Semantic feedback**

| Token | Value | Use |
|---|---|---|
| `--success` | `#2fd99a` | Correct, banked streak, Today ✓ |
| `--warning` | `#ffc24d` | Combo, Perfect, caution |
| `--danger` | `#ff5c6b` | Wrong, miss |
| `--info` | `#5b8def` | Neutral highlight |
| `--gold` / `--gold-deep` | `#ffd24a` / `#ffab2e` | Stars, XP |
| `--gradient-hero` | jade → cyan → cobalt | Brand CTA and wordmark |
| `--gradient-fire` | `#ffc24d` → `#ff5c6b` | Grade S / Perfect |
| `--gradient-gold` | `#ffd24a` → `#ffab2e` | Stars, premium marks |
| `--gradient-premium` | `#9a6df5` → `#ec4faf` | Unlock |

Miss copy on Home and quiz uses `#ff8a8f` with a full `rgba(255, 92, 107, …)` border. Quiz correct/wrong tiles use a full green or red hairline plus a light fill (`.q-opt.correct` / `.q-opt.wrong`, `.q-fb-panel.is-good` / `.is-bad`). Keep good/bad as full-surface states, not a left bar.

### Typography

Self-hosted variable fonts in `public/fonts`. No third-party font CDN.

| Token | Family | Job |
|---|---|---|
| `--font-game` | Orbitron | Brand, big root word, scores, grades |
| `--font-display` / `--font-body` | Outfit | UI, body, buttons |
| `--font-mono` | JetBrains Mono | Eyebrows, counts, breakdowns. UPPERCASE + `--track-label` `0.16em` |

Sizes: `--fs-xs` 0.7rem through `--fs-xl` 1.85rem. Display clamps: `--fs-h1`, `--fs-h2`, `--fs-display`. Body line-height `--lh-body` 1.62.

### Radii, elevation, spacing

Spacing: `--space-1` 4px … `--space-9` 100px. Gutter `--gutter` 5%. App chrome also uses `--ww-chrome-clear: 72px` so a phone toolbar cannot cover the last control.

Radii: `--radius-sm` 7px, `--radius-md` 11px, `--radius-lg` 16px, `--radius-xl` 24px, `--radius-pill` 100px. Cards and the detail panel use `--radius-xl`. Garden beds use slightly irregular 16–22px corners on purpose.

Elevation is two systems:

1. Neutral drop: `--shadow-card`, `--shadow-card-lg`, `--shadow-pop`, `--shadow-inset-hi`
2. Jewel glow keyed to `--spark-rgb`: `--glow-spark`, `--glow-spark-sm`, `--glow-spark-lg`

Canonical card (`.card`, `.ww-card2`, `.ww-detail`): `--bg-card` plus a top jewel wash `linear-gradient(180deg, rgba(var(--spark-rgb), 0.05–0.07), transparent)`, a full `rgba(var(--spark-rgb), 0.16–0.22)` border, and a soft spark glow.

### Touch targets (44px, #165)

Every kid-facing control is at least **44×44 CSS px**. Tests lock this in `src/ui/kidTap.test.ts`, `src/ui/hearControl.test.ts`, `src/ui/a11y/a11y.test.tsx`, and receipt/paywall tests.

Shipped examples:

- `.ww-brand`, `.ww-today-item`, `.ww-legal-links a`, `.ww-for-grownups button`: `min-height: 44px`
- `.ww-nav-btn`, `.ww-hear`, `.q-x`, `.ww-index-x`: `44×44`
- `.ww-menu-row`: `min-height: 52px`; garden beds `min-height: 64px`
- `.btn` 48px, `.btn-sm` / `.btn-ghost` / `.chip` / `.q-opt` / `.q-daily-chip`: 44px
- Inputs on the gate, receipt, and parent dashboard: `min-height: 44px`
- Parent dashboard learner rows (`.ww-student-start`) are the full-width Start target, `min-height: 64px`, with a trailing chevron. Active learner says **Now learning** in the meta line. Footer exits are `.ww-dash-link` rows, 44px, with a chevron.
- Parent account (`Grownups`) and Have a code (`Redeem`) use the same full-width `LinkRow` list: one primary action, then 44px rows with a trailing chevron. Sign in and Create account stay equal rows.
- The full set (`ScholarOffer`) lists what Single Scholar includes in one jade card, then a full-width Continue and a Back to learning chevron row. No price on this screen.
- Parent sign-in (`AuthScreen`) shows visible Parent email / Password labels, equal 44px Sign in / Create account mode buttons, and Forgot password / Back to learning as full-width chevron rows. When Sign in, Create account, Already bought?, or Forgot password started on the plan, Back to the plan sits above Back to learning and returns to Single Scholar, still behind the grown-up check. Parent account’s Sign in stays a plain sign-in, with no plan return.
- Grown-up check (`ParentGate`) keeps the labeled sum and Continue, then Back to learning as a full-width chevron row. Form titles wrap on a word, not mid-word.
- Progress report (`ProgressReport`) lists root sets, words, activity, and practice. Date fields sit in a two-column row; Print is full width; Back is a chevron row. On a phone, word and practice rows stack with labels instead of a crushed table. Print restores the table.
- Support (`/support`) keeps the contact copy and uses a full-width Back to learning chevron row.

Do not shrink nav arrows to fit a long name. Let the name wrap (`src/ui/kidTap.test.ts`). On coarse pointers, `.btn-sm` stays 44px.

### Grown-up gate visual separation (#164 / #166)

Kids never see prices, receipts, buy buttons, account forms, or outbound legal links on a learning screen.

**Kid surfaces**

- Home header shows the brand and one quiet **For grown-ups** control (`.ww-for-grownups`). No Sign in, Go Premium, Dashboard, or Sign out on Home.
- While a card, Daily, or Root Rush is open, the header keeps only the home button (#164).
- A locked tier, dimmed Browse root, or Rush level above the free set opens **Ask a grown-up** (`AskGrownup`). Copy is `This one is locked. A grown-up can open the full set for you.` Actions: **Keep playing** and **I'm a grown-up**. No price, no buy button, no email field, no outbound link.
- Garden beds that are locked say **Locked** and show a lock mark. They never show `$49` or a store CTA (`gardenBedSub`).

**Grown-up surfaces**

- **For grown-ups** and **I'm a grown-up** open the two-digit addition check (`ParentGate`). A miss swaps in a new sum. Passing lasts `PARENT_GATE_MS` (3 minutes) and resets when leaving the grown-up area.
- After the check: Parent account, Sign in, Go Premium, dashboard, receipt, redeem, progress report.
- Receipts (`.ww-receipt`) and the paywall live only behind that gate.
- Privacy, Terms, and Support stay public at `/privacy`, `/terms`, `/support`. In the app they are linked from the grown-up area. The kid footer does not send a child off-site.

Paywall error paths fail closed. A fetch error must not leave a visitor entitled (`src/core/hydrate.ts`).

---

## 2. Brand exceptions

Wondral Words is a paid kids’ learning game. The jewel-card personality is the product. Keep it. Ban generic AI UI slop around it.

**Keep (intentional brand)**

- Subtle jewel radial and linear tints on Daily, Root Rush, garden beds, profile band, detail panel, and quiz cards. Depth comes from the full jewel wash, not from a left accent bar.
- Glowing mastery rings: `.ww-ring` and `.ww-garden-ring` are conic fills of `rgb(var(--spark-rgb))` with a spark bloom. Locked rings go gray and lose the glow.
- Celebratory grade and star moments: `.q-grade`, `.q-stars`, `.ww-grade`, `.ww-celebrate`, gold XP pill. Confetti is jewel + gold, one burst, no sound (`Celebration.tsx`).
- Canvas root-story scenes: live 2D drawings whose motion depicts the root’s meaning (fire on Pyr, water on Aqua). Scenes are code, not AI stills. Marketing/hero/OG art may be generated; core per-root scenes may not.
- Emoji as the icon system, one per element. The mark is 🌱 in a `--gradient-hero` square.
- Soft ambient blooms on `.rw-ambient`.

**Ban (generic AI UI slop)**

- Purple-on-white SaaS dashboards, glassmorphism stacks, neon mesh blobs unrelated to a jewel.
- Inter / system-ui as the brand face. Orbitron / Outfit / JetBrains Mono stay.
- Decorative icon rows, fake 3D cards, stock illustrations of children.
- Marketing headlines on kid screens (“Unlock your potential”, “seamless learning journey”).
- A second visual language on the grown-up side. Parent screens stay on the same dark canvas and type stack, quieter, with prices only after the gate.

When a new surface needs personality, reuse `--spark-rgb` tints, mastery rings, and scene canvases. Do not invent a new palette.

---

## 3. Motion rules (Emil Kowalski)

House motion is snappy ease-out. Tokens in `src/styles/tokens/motion.css`:

| Token | Value |
|---|---|
| `--ease-snap` | `cubic-bezier(0.2, 0.8, 0.2, 1)` |
| `--ease-soft` | `cubic-bezier(0.4, 0.0, 0.2, 1)` |
| `--dur-fast` | `0.15s` hover, color |
| `--dur-med` | `0.25s` transforms |
| `--dur-slow` | `0.4s` expand / short entrance |
| `--dur-enter` | `0.6s` reserved for rare big fades |
| `--lift-card` / `--lift-btn` | `translateY(-4px)` / `translateY(-2px)` |
| `--press` | `scale(0.98)` |

### Animate transform and opacity

Interactive UI motion uses `transform` and `opacity` only. Do not animate `width`, `height`, `top`, `left`, `margin`, or `padding` on buttons, tabs, rows, drawers, or cards.

Shipped interactive examples already follow this: `.btn` press/lift, `.ww-menu-row` hover, `.ww-garden-bed` hover, `.q-opt` hover, `rw-rise` / `ww-mode-in` / `ww-garden-bed-in` entrances.

Progress fills that currently transition `width` (`.ww-growth-bar > i`, `.q-prog span`) are the exception to retire when those rules are next touched: prefer `transform: scaleX()` on a full-width bar.

Color, border-color, background, box-shadow, and filter may change for state. They are not a substitute for layout animation.

### Durations and stagger caps

Everyday controls stay in **150–300ms** with `--ease-snap` or `--ease-soft`. Hover and press use `--dur-fast`. Panel and row transforms use `--dur-med`.

Stagger is allowed only for a short first paint of sibling tiles:

- Daily / Rush mode rows: `animation-delay: calc(min(var(--mode-i, 0), 5) * 55ms)` — cap the index at 5.
- Garden beds: `animation-delay: calc(var(--garden-i, 0) * 55ms)`. Keep the step at 55ms. Do not add a second stagger on the same list.
- Total stagger from first to last sibling stays under **300ms**.

Do not stagger quiz options, today chips, or index chips.

### No bounce on everyday controls

Buttons, tabs, rows, chips, drawers, and nav pills use lift + press scale. No spring, no overshoot, no `easeBack` on DOM chrome.

Allowed exceptions, and only these:

- Canvas story scenes may use a small pictogram pop (`easeBack` in `sceneStory.ts`) because the motion *is* the lesson.
- Scene tap replay may use the existing 360ms `ww-scene-bounce-*` scale pulse (1 → 1.025 → 1). Reduced motion skips it.
- Celebration confetti is a one-shot canvas burst, not a control.

`.ww-nav-btn:active { transform: scale(0.92) }` is a press, not a bounce. Do not add overshoot after it.

### `prefers-reduced-motion: reduce`

`motion.css` already collapses animation and transition durations. New motion must still declare an explicit reduced-motion end state so hierarchy stays intact with **zero** distracting motion:

- Entrances finish visible: opacity 1, transform none (see `.ww-menu-row.is-mode` and quiz `.q-card` reduced-motion blocks).
- Pulses stop (eyebrow dots, Hear listen glow, root glow).
- Canvas scenes freeze at `t = 0` with `opts.still` (`Scene.tsx`). No rAF loop.
- Word-builder shows the joined end state (`.ww-wb.is-static`).
- Confetti does not run.
- Scene tap still speaks the root; it does not replay or bounce (`Deck.tsx`).

Reduced motion keeps color, type, rings, lock state, and 44px targets. It does not hide content.

### Low-end devices, gameplay timing, audio

- `Scene.tsx` caps `devicePixelRatio` at 2, sizes from the container, and stops the rAF loop when `active` is false. Off-screen cards must not burn CPU.
- Celebration canvas uses the same DPR cap and a 1600ms burst.
- Hear and Yes clips are baked MP3s (`public/audio/hear/{id}.mp3`, `public/audio/yes/{id}.mp3`). No Web Speech, no runtime TTS, no network on tap. A missing clip fails quietly (`src/core/speak.ts`).
- One shared audio element. A new clip replaces the current one. Next stays closed while a Hear/Yes clip is playing (`DeckNav.tsx`).
- Celebration and growth stage-up add no sounds.
- Quiz timing, combo, and Hear beats stay on the existing clocks. Do not add decorative delay in front of an answer tap.
- Hover lift is a mouse affordance. On `(hover: none)`, hover transforms are cleared and mode rows / garden beds use press `scale(0.98)`.

---

## 4. UI unslop rules (adapted from @gkurttech)

### 1. No colored left card borders

Use a subtle **full** border, surface contrast, or a jewel tint. Shipped cards already do this: `.ww-card2`, `.ww-detail`, `.ww-menu-row.is-mode`, `.ww-garden-bed`, `.q-card`. Miss and lock states recolor the whole hairline. Do not add `border-left: 4px solid …`.

### 2. Delete extra helper text

If the control already says Play Bio, Continue Daily, or Locked, do not add a sentence that repeats it. First-run Home hides Daily / Rush tiles on a phone so one Play tap wins. Keep helper lines that carry real state a kid cannot see otherwise (miss recap, Hear hold, streak risk).

### 3. Never nest modals

One overlay at a time. Ask a grown-up is a full-screen dialog; the app behind it is `inert`. Root Rush / Daily are a single `.q-rush` overlay. The Browse index is one overlay. Do not open the parent gate on top of Ask a grown-up, or a receipt on top of the paywall. Route to the next full screen instead.

### 4. Plain, functional copy

Kid and parent labels stay direct: Play, Continue, Keep playing, Ask a grown-up, For grown-ups, Locked, Remember Geo. No “users”, “seamless”, “delight”, or classroom lecture. Grown-up checkout copy may name the plan and the price only after the gate.

### 5. Cut redundant cards, tabs, and wrappers

Home is profile band + mode tiles + garden path + one detail panel. Do not wrap a jewel card in a second card. Do not add a tab strip that repeats Daily / Rush / tiers. First-run already drops extra chrome. The progress report does not repeat Root sets / Words / Practice counts above the lists that already show them.

### 6. Badges for exceptions only

`.ww-tag` / `.badge` mark FREE, PLAY, HERE, Soon, miss, lock, or a tested-root exception. Do not badge every root, every chip, or every correct answer. Stars and ✓ / ! marks are status, not decoration.

### 7. Locked media and scene heights

Reserve height before the canvas paints so the lesson does not jump.

| Surface | Reservation |
|---|---|
| Deck scene `.ww-scene` | `height: clamp(180px, 32vh, 280px)` |
| Home preview `.ww-detail-scene` | `height: 168px` |
| Lesson scene `.ww-scene2` | `aspect-ratio: 16 / 9`, `min-height: 180px`, `max-height: min(280px, 36svh)` |
| Phone stacked lesson / intro `.ww-scene2` | `height: clamp(140px, 26svh, 200px)`, `min-height: 140px`. Intro uses the same lock so Show the questions does not jump. |
| Quiz scene `.q-scene` | `aspect-ratio: 16 / 9`, `min-height: 120px`, `max-height: min(180px, 24svh)` |
| Short window (`max-height: 520px`) | Deck scene 72px; quiz scene 64px. Height is explicit. |

`Scene.tsx` fills the reserved box. Do not let an unloaded canvas collapse the card.

### 8. Full-row clickable targets with clear chevrons

Mode rows, garden beds, today items, index chips, and quiz options are the hit target. Minimum height 44px (rows are 52–64px). Trailing affordance is a chevron (`›`) or Play ›, not a tiny text link inside the row. The whole `<button>` is clickable (`TierMenu.tsx`).

### 9. Standard checkout and form placement

Grown-up checkout stays predictable:

1. What you unlock
2. Plan card with price and includes
3. One primary action (`Choose Single Scholar`)
4. Secondary actions (Sign in, Create account, Already bought?, Have a code?, Parent account, Back to learning)
5. Legal line and the parent path steps

No surprise jump from a kid lock screen into Stripe. Checkout flags stay **off** unless both `VITE_CHECKOUT_ENABLED` and `CHECKOUT_ENABLED` are the string `true` (`src/core/checkoutEnabled.ts`, `docs/go-live-checkout.md`). With flags off, the paywall says purchases aren’t open and shows no buy button. Do not flip those flags in a UI PR. Grown-up gates stay in front of the plan.

Forms: label, field, primary, then ghost back. Gate input is 44px, numeric, labeled with the sum.

### 10. Matching loading skeletons

When a surface waits on auth, entitlement, or a receipt, the placeholder must match the loaded geometry: same card radius, same row height, same receipt two-column grid, same primary button slot. Nothing jumps when data arrives.

Today the paywall uses in-place button busy states (`Opening secure checkout…`, `aria-busy`) rather than skeleton cards. New async panels (dashboard roster, receipt, report) should reserve the real layout. Do not swap a spinner-only block for a tall card after load.

---

## 6. Phase 2: Tactile micro-interactions

Selective patterns adapted from [@the_luckforest](https://x.com/the_luckforest) tactile UI work. Implemented in `src/styles/tactile.css` (imported from `src/main.tsx` immediately after `quiz.css`). Keep everyday motion calm for a kid-facing literacy app — no springy DOM chrome.

### Adopted

| Pattern | Where | Rule |
|---|---|---|
| **Tabular numerals** | `font-variant-numeric: tabular-nums` on live counters | Root Rush HUD (question index, score, combo), Daily Challenge progress, Home profile stats / XP / tier progress, Progress Report counts and tables |
| **Concentric corners** | `outerRadius = innerRadius + padding` via `--ww-radius-outer` and `--ww-radius-inner` | Jewel cards (`.q-card`, garden beds, Home mode rows), quiz option cards, sheets (Ask a grown-up, Browse index), nested keys/badges |
| **Sliding active highlight** | GPU `transform: translate3d(...)` pill, 180–220ms `--ease-snap` | Root Rush tier chips (`.ww-segment` + `.ww-segment-pill`) |
| **Backdrop + sheet settle** | Backdrop `opacity` fade + sheet `translateY` settle, 180–240ms | Quiz overlays (`.q-rush`), Ask a grown-up (`.ww-ask`), Browse index (`.ww-index`) |
| **Checkmark draw** | SVG `stroke-dashoffset` ~220ms ease-out | Correct quiz/challenge feedback panels (Root Rush, Daily) |
| **Confirmation pulse** | `transform: scale` ~220ms, no overshoot | `.q-fb-panel.is-good`, `.q-opt.correct`, `.ww-recall-opt.correct` |
| **Error shake** | Horizontal `translateX`, ~240ms, ±4–6px | Wrong `.q-opt` / `.ww-recall-opt`, parent-gate miss input |

### Skipped gimmicks (and why)

- **Text-decode / scramble reveals** — distracting on a reading app; stable copy helps kids track meaning.
- **Circular theme wipes** — feels like a demo transition, not a calm lesson flow.
- **Cursor-chasing parallax** — wrong for touch-first kids and low-end phones; burns compositor budget.
- **Bounce / spring on everyday buttons** — conflicts with §3 “no bounce on everyday controls”; canvas scenes and one-shot celebration stay the only exceptions.

### `prefers-reduced-motion: reduce`

`tactile.css` mirrors §3: sliding pill jumps instantly (no transition); overlay/sheet animations disabled with full opacity; checkmark renders at full stroke (no draw); confirmation pulse and error shake off; **44×44 CSS px** min-heights on segmented chips, quiz options, recall opts, and gate inputs unchanged.

---

## 5. Review and verification checklist

Use this on every UI PR.

**Tokens and layout**

- [ ] New color, type, radius, shadow, and space come from the token files. No one-off hex unless it is a documented miss/lock exception already in CSS.
- [ ] Jewel surfaces set `--spark`, `--spark-rgb`, and `--grad` together. Same item, same jewel.
- [ ] Cards use a full hairline or jewel tint. No colored left border.
- [ ] Kid controls are ≥ 44×44. Long names wrap; nav arrows do not shrink.
- [ ] Scene, preview, and media boxes keep their reserved height or aspect-ratio at 390, 768, and 1280 widths, and in short landscape (`max-height: 520px`).

**Grown-up split**

- [ ] A kid on Home, a card, Daily, or Rush sees no price, receipt, buy button, Sign in, or outbound legal link.
- [ ] Locked content opens Ask a grown-up with Keep playing. The math check still sits in front of the plan.
- [ ] Checkout flags stay off unless the PR is explicitly a go-live change. Paywall errors fail closed.

**Motion**

- [ ] Interactive motion is transform/opacity, 150–300ms, `--ease-snap` or `--ease-soft`.
- [ ] No bounce or spring on buttons, tabs, rows, or drawers.
- [ ] Stagger, if any, uses a 55ms step and a total under 300ms.
- [ ] `prefers-reduced-motion: reduce` leaves the end state visible, stops pulses and canvas loops, and keeps 44px targets.
- [ ] Phase 2 tactile rules in `tactile.css`: tabular counts, concentric radii, sliding segment pill, overlay settle, checkmark draw / error shake with reduced-motion fallbacks (§6).
- [ ] Hear/Yes audio behavior is unchanged. Celebration stays silent.

**Copy and structure**

- [ ] Labels are plain. No filler that repeats the button.
- [ ] One overlay at a time. No modal-on-modal.
- [ ] Badges mark exceptions only.
- [ ] Rows are full-hit targets with a chevron or equivalent.
- [ ] Loading placeholders match the loaded card, row, or receipt.

**Screenshots and critique**

Capture and critique at least:

1. **Mobile 390×844** — Home (first-run and returning), a root card, Daily or Rush play, Ask a grown-up, grown-up gate.
2. **Tablet / desktop** (768 and 1280) — Home master-detail, paywall after the gate, receipt on the dashboard.

Look for overflow, clipped names, tap targets under 44px, layout shift when a scene or receipt appears, and any price leaking onto a kid screen.

Optional advisory scan (does not replace the screenshot critique):

```bash
npx impeccable detect
```

**Repo gates**

```bash
npm run test
npm run lint
npm run build
```

All three stay green. UI work that changes CSS selectors locked by tests (`kidTap`, `hearControl`, `a11y`, `homeModePolish`, receipt, paywall) updates those tests in the same PR.
