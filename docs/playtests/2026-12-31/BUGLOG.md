# Wondral Words kid playtest — 2026-12-31

Automated playthrough of the local production preview (`vite preview`) and the Vite dev server, at phone **390×844** and tablet **820×1180**. Checkout stayed off. Grown-up gates stayed on. No price, plan, refund, legal, consent, or age wording was changed.

Playtest started on `5a6c0ee1`. Confirmed bugs were rechecked on `6fe53b02` after the night builder and feels-instant merges.

## What was played

| Pass | Viewport | Lessons | Daily | Rush | Review |
| --- | --- | ---: | ---: | ---: | --- |
| Free starter set | phone 390×844 | 26 / 26 | 5 / 5 | finished | Remember Bio |
| Free starter set | tablet 820×1180 | 26 / 26 | 5 / 5 | finished | Remember Bio |
| Full curriculum (entitled locally, no checkout) | phone 390×844 | 441 / 441 | 5 / 5 | finished | ok |
| Full curriculum (entitled locally, no checkout) | tablet 820×1180 | 441 / 441 | 5 / 5 | finished | ok |

**Lesson completions: 934** (26+26+441+441). Also walked wrong answers, double taps, fast taps, refresh mid-lesson, Daily, Root Rush, Remember, and the parent path behind the grown-up check.

Parent path on this preview (no Supabase): For grown-ups → The full set → math check → plan with checkout closed → Sign in / Create account / Parent account degrade to “Accounts coming soon.” `/privacy`, `/terms`, and `/support` returned 200.

## Bug count by severity

| Severity | Count |
| --- | ---: |
| Critical | 0 |
| High | 2 |
| Medium | 3 |
| Low / notes | 3 |

## High

### H1. Double-tap on Play Bio opens All Roots

**Where:** phone home → first lesson  
**What a kid does:** taps Play Bio twice, which kids do constantly.  
**What happens:** the first tap opens Bio. The second tap lands on the ☰ index button that appears in the same place, so All Roots covers the lesson.

![Double-tap opens All Roots](screenshots/phone-free-double-tap.png)

### H2. Which-word quiz still says “Tap what … means”

**Where:** lesson quiz, phone and tablet  
**What a kid sees:** “Tap what Photo means.” sitting over “WHICH WORD IS BUILT FROM THIS ROOT?” The tiles are words (Photograph), not meanings. A 5–9 year old is told to tap a meaning that is not on the card.

![Which-word copy mismatch](screenshots/phone-which-word-copy.png)

## Medium

### M1. Phone Back leaves the lesson

The app does not put lesson views on history. Browser Back from Bio goes to the previous site page, or leaves the app if Home was the first page. In-app `← ALL ROOTS` works. Kids using the phone Back button can drop out of the lesson.

### M2. Hear leftover on an other-piece question

After Hear, a piece question such as “what does duct mean?” can still show the root hear line (`ah kwuh · water` / `dikt · speak`). The leftover line is not the answer tile, but it names a different thing than the question.

### M3. Phone intro scene is a short dark strip

On a 390×844 phone the intro scene is clamped to about 96–140px. Story scenes that start in the dark (Sylv eyes, Bio rain) read as almost empty until the story advances. Tablet has more room.

![Sylv intro on phone](screenshots/phone-sylv-intro-scene.png)

## Notes for Craig (not treated as ship bugs)

1. **Daily and Root Rush stay hidden on phone and tablet until the 26 free roots are done.** Home uses `isNextPlayHome`, and phone CSS hides mode rows while that is true. Tests lock this “one fat Play” path. After the free set, Daily and Rush appear and both finished cleanly.
2. **Add learner / dashboard need a backend.** This preview has no Supabase, so Sign in, Create account, and Parent account show “Accounts coming soon.” Checkout stayed closed (`Purchases aren’t open yet`).
3. **Story scenes start dark on purpose.** A 350ms canvas sample flagged Cent, Circum, Hex, Sylv, and Cosm as sparse; later frames and tablet shots showed the story start (centipede beads, woods eyes). Not logged as missing art.

## What held up

- All 441 hear clips and 441 yes clips are present; Hear on Bio returned the clip.
- Refresh mid-path resumed Photo (card 03) with progress kept.
- Wrong answers marked wrong; correct answers marked correct. No wrong-marked-right found.
- Grown-up check rejected a wrong sum and accepted the right one.
- Legal pages loaded.
- After the free set, phone and tablet home showed Daily, Rush, and Remember Bio.

![Phone home after free set](screenshots/phone-free-home-after.png)

![Daily done](screenshots/phone-free-daily.png)

![Rush result](screenshots/phone-free-rush.png)

![Remember Bio](screenshots/review-card.png)

![Plan with checkout off](screenshots/phone-plan-checkout-off.png)

## Fixes

- H2 which-word lead copy
- H1 double-tap opening All Roots

M1–M3 and the Craig notes are left open.
