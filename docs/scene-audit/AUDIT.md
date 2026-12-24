# Scene consistency audit (used scenes only)

Generated: 2026-12-24T04:11:44.003Z

Catalog roots map to **441** distinct scene keys via `sceneForRoot`. **79** flagged by pixel heuristics (review off-center by eye for story scenes).

### Fixes in this pass (used scenes)

| Scene | Root(s) | Why | Change |
| --- | --- | --- | --- |
| `punct` | Punct | mid sparse | Jewel balloon pop + denser confetti at mid-t |
| `cosm` | Cosm | mid sparse | Brighter earlier spiral; palette core/planets/stars |
| `fil` | Fil | mid sparse | Earlier dew, thicker web, palette spider |
| `mel` | Mel | near-duplicate still vs `ami` | Reduced-motion still at **6.4** (payoff pictograms); honeycomb jar + orbiting bees vs `ami` |
| `ami` | Ami | near-duplicate still vs `mel` | Reduced-motion still at **6.4**; twin figures + umbrella, dry patch + edge rain vs `mel` |
| `tex` | Tex | near-duplicate still vs `gastr` | Reduced-motion still at **6.4**; loom posts + finished drape vs `gastr` stomach |
| `gastr` | Gastr | near-duplicate still vs `tex` | Reduced-motion still at **6.4**; stomach bean + settled bites/smile vs `tex` weave |
| `puls` | Puls | still clipped / off-pad | Centered pad + rocket; capped lift (jewel `pal`); payoff + full rocket in frame at **6.4** |

All seven story scenes use `opts.still ? 6.4 : t % 7.2` (finished story + payoff row). `puls` uses the same still time.

Captures: `captures/before/` → `captures/after/` for the seven story scenes, `gastr`, and **`puls`** (still + mid, phone + tablet).

## Flagged used scenes

| Scene | Roots | Flags | still cov | mid cov |
| --- | --- | --- | ---: | ---: |
| `abPre` | Ab | mid:off-center | 32.6% | 10.9% |
| `acu` | Acu | mid:off-center | 54.8% | 32.4% |
| `adPre` | Ad | mid:off-center | 40.0% | 17.5% |
| `agr` | Agr | mid:off-center | 76.8% | 57.9% |
| `alb` | Alb | mid:off-center | 100.0% | 25.4% |
| `astro` | Astro | mid:off-center | 32.7% | 9.4% |
| `aug` | Aug | still:off-center, mid:off-center | 36.1% | 6.3% |
| `brev` | Brev | mid:off-center | 37.9% | 19.6% |
| `cad` | Cad | mid:off-center | 48.7% | 28.6% |
| `capit` | Capit | mid:off-center | 41.3% | 19.4% |
| `capr` | Capr | mid:off-center | 56.6% | 33.6% |
| `cav` | Cav | mid:off-center | 49.0% | 28.1% |
| `celebr` | Celebr | mid:off-center | 32.6% | 11.5% |
| `co` | Co | mid:off-center | 46.6% | 22.6% |
| `contra` | Contra | mid:blank | 62.0% | 1.2% |
| `cub` | Cub | mid:off-center | 60.8% | 46.6% |
| `culp` | Culp | mid:off-center | 46.6% | 26.7% |
| `cumul` | Cumul | mid:off-center | 74.3% | 16.6% |
| `curr` | Curr | mid:off-center | 42.4% | 21.2% |
| `dePre` | De | mid:off-center | 100.0% | 100.0% |
| `dom` | Dom | mid:off-center | 49.6% | 26.4% |
| `dur` | Dur | mid:off-center | 43.2% | 13.5% |
| `err` | Err | mid:off-center | 37.7% | 16.6% |
| `exPre` | Ex | mid:off-center | 31.6% | 8.6% |
| `famil` | Famil | mid:off-center | 60.7% | 22.3% |
| `fel` | Fel | mid:off-center | 29.2% | 8.3% |
| `flect` | Flect | mid:off-center | 61.0% | 34.4% |
| `form` | Form | still:off-center | 24.8% | 29.4% |
| `fort` | Fort | mid:off-center | 52.7% | 20.9% |
| `geo` | Geo | mid:off-center | 51.2% | 35.8% |
| `glac` | Glac | mid:off-center | 60.1% | 39.8% |
| `graph` | Graph | mid:off-center | 56.2% | 33.7% |
| `grav` | Grav | mid:off-center | 35.9% | 14.6% |
| `herb` | Herb | mid:off-center | 44.3% | 17.5% |
| `hipp` | Hipp | mid:off-center | 45.6% | 21.9% |
| `inter` | Inter | mid:off-center | 77.8% | 32.1% |
| `ira` | Ira | mid:off-center | 33.5% | 12.6% |
| `labor` | Labor | mid:off-center | 41.7% | 24.9% |
| `laps` | Laps | mid:off-center | 43.2% | 22.1% |
| `later` | Later | mid:off-center | 42.0% | 16.5% |
| `long` | Long | mid:off-center | 42.4% | 18.9% |
| `luc` | Luc | mid:off-center | 53.7% | 33.5% |
| `medi` | Medi | mid:off-center | 42.2% | 10.0% |
| `min` | Min | mid:off-center | 38.5% | 17.4% |
| `mot` | Mot | mid:off-center | 53.9% | 23.7% |
| `mut` | Mut | mid:off-center | 31.6% | 8.2% |
| `narr` | Narr | mid:off-center | 39.6% | 17.8% |
| `noct` | Noct | mid:off-center | 53.5% | 27.4% |
| `numer` | Numer | mid:off-center | 38.2% | 13.8% |
| `ocul` | Ocul | mid:sparse, mid:off-center | 49.4% | 1.7% |
| `ord` | Ord | mid:off-center | 45.2% | 20.9% |
| `overPre` | Over | mid:off-center | 33.9% | 11.0% |
| `ovi` | Ovi | mid:off-center | 40.7% | 18.2% |
| `phon` | Phon | mid:off-center | 36.7% | 20.9% |
| `plan` | Plan | mid:off-center | 47.3% | 27.4% |
| `plen` | Plen | mid:off-center | 45.4% | 21.6% |
| `porc` | Porc | mid:off-center | 35.3% | 12.6% |
| `press` | Press | mid:off-center | 42.4% | 19.8% |
| `prim` | Prim | mid:off-center | 36.4% | 14.6% |
| `puls` | Puls | still:off-center, mid:off-center | 28.2% | 8.9% |
| `quad` | Quad | mid:off-center | 38.9% | 12.4% |
| `rect` | Rect | mid:off-center | 36.1% | 13.3% |
| `riv` | Riv | mid:off-center | 66.8% | 44.6% |
| `sacchar` | Sacchar | mid:off-center | 35.7% | 13.7% |
| `saur` | Saur | mid:off-center | 42.9% | 20.2% |
| `scal` | Scal | mid:off-center | 36.0% | 13.1% |
| `schol` | Schol | mid:off-center | 40.9% | 21.1% |
| `scope` | Scope | mid:off-center | 30.2% | 6.1% |
| `sect` | Sect | mid:off-center | 43.7% | 20.8% |
| `sed` | Sed | mid:off-center | 63.8% | 48.1% |
| `sult` | Sult | mid:off-center | 50.1% | 29.4% |
| `tard` | Tard | mid:off-center | 32.7% | 10.2% |
| `taur` | Taur | mid:off-center | 42.1% | 20.8% |
| `termin` | Termin | mid:off-center | 44.3% | 15.4% |
| `unPre` | Un | mid:off-center | 48.4% | 25.0% |
| `und` | Und | mid:off-center | 67.8% | 49.1% |
| `urs` | Urs | mid:off-center | 62.8% | 34.0% |
| `val` | Val | mid:off-center | 60.1% | 41.0% |
| `vol` | Vol | mid:off-center | 36.7% | 15.8% |

## Artifacts

- `audit-summary.json` — compact flagged list
- `contact-sheet-used-still-phone.png` — all **used** scenes (still)
- `captures/before/` and `captures/after/` — evidence for changed scenes
