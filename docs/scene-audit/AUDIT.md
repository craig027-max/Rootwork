# Scene consistency audit

Generated: 2026-12-24T04:04:33.311Z

Scenes audited: **766**. Flagged: **172** (after heuristics tuning + targeted scene fixes).

### Fixes in this pass

| Scene | Issue | Change |
| --- | --- | --- |
| `lasting` | Still/mid blank (unfilled path) | Filled + stroked anchor block |
| `letter` | Still blank (stroke animation at t=0) | Reduced-motion draws complete “A” |
| `new` (`fresh`) | Blank at loop start | Minimum spark size so the frame is always visible |
| `number` | Single dot / modulo glitch at mid-t | Five-dot pyramid; still shows full count |
| `swift` | Sparse, off-center still | Stronger trail; still frame centered on panel |
| `wish` | Sparse | Star + spark trail using jewel colors |
| `weep` / `key` | Sparse | Larger tears; filled key + lock |
| `against` / `alarm` | Sparse | Added glow / filled flash shape |
| `contra` | Mid frame empty between beats | Center standoff dots + midline during clash phase |
| `stars` | Thrown negative star radius | Clamped twinkle pulse |
| `disc()` helper | Crashes on r≤0 | No-op guard |

Before/after PNGs: `captures/before/` and `captures/after/` (phone still).

## Flagged scenes

| Scene | Sample root | Flags | Notes |
| --- | --- | --- | --- |
| `abPre` | Ab | mid:off-center | still cov 32.6%, Δluma 59.9 |
| `across` | — | still:off-center, mid:off-center | still cov 24.2%, Δluma 67.1 |
| `acu` | Acu | mid:off-center | still cov 54.8%, Δluma 69.5 |
| `adPre` | Ad | mid:off-center | still cov 40.0%, Δluma 60.2 |
| `agr` | Agr | mid:off-center | still cov 76.8%, Δluma 62.8 |
| `alb` | Alb | mid:off-center | still cov 100.0%, Δluma 113.1 |
| `angle` | — | still:sparse, mid:sparse | still cov 2.6%, Δluma 112.4 |
| `astro` | Astro | mid:off-center | still cov 32.7%, Δluma 63.0 |
| `aug` | Aug | still:off-center, mid:off-center | still cov 36.1%, Δluma 65.4 |
| `away` | — | still:off-center | still cov 3.8%, Δluma 103.9 |
| `back` | — | still:sparse, mid:sparse | still cov 2.2%, Δluma 84.7 |
| `bee` | — | still:sparse, mid:sparse | still cov 2.2%, Δluma 168.0 |
| `bend` | — | still:sparse, mid:sparse | still cov 2.9%, Δluma 119.0 |
| `beyond` | — | still:off-center, mid:off-center | still cov 41.8%, Δluma 60.3 |
| `boat` | — | still:off-center | still cov 5.6%, Δluma 105.8 |
| `born` | — | still:off-center, mid:off-center | still cov 32.1%, Δluma 55.9 |
| `brev` | Brev | mid:off-center | still cov 37.9%, Δluma 69.2 |
| `burden` | — | still:sparse | still cov 3.0%, Δluma 131.0 |
| `cad` | Cad | mid:off-center | still cov 48.7%, Δluma 63.3 |
| `capit` | Capit | mid:off-center | still cov 41.3%, Δluma 106.5 |
| `capr` | Capr | mid:off-center | still cov 56.6%, Δluma 68.8 |
| `care` | — | still:sparse, mid:sparse | still cov 2.6%, Δluma 104.4 |
| `carry` | — | still:sparse, mid:sparse | still cov 2.3%, Δluma 127.0 |
| `cav` | Cav | mid:off-center | still cov 49.0%, Δluma 69.6 |
| `celebr` | Celebr | mid:off-center | still cov 32.6%, Δluma 67.1 |
| `clock` | — | still:near-duplicate | similar still to `circle`; still cov 22.0%, Δluma 41.6 |
| `co` | Co | mid:off-center | still cov 46.6%, Δluma 75.5 |
| `cosm` | Cosm | mid:sparse | still cov 25.4%, Δluma 54.6 |
| `crowd` | — | still:sparse, mid:sparse | still cov 3.0%, Δluma 107.9 |
| `cub` | Cub | mid:off-center | still cov 60.8%, Δluma 65.8 |
| `culp` | Culp | mid:off-center | still cov 46.6%, Δluma 76.6 |
| `cumul` | Cumul | mid:off-center | still cov 74.3%, Δluma 77.6 |
| `curr` | Curr | mid:off-center | still cov 42.4%, Δluma 66.9 |
| `day` | — | still:sparse, mid:sparse | still cov 3.0%, Δluma 84.3 |
| `dePre` | De | mid:off-center | still cov 100.0%, Δluma 76.5 |
| `dom` | Dom | mid:off-center | still cov 49.6%, Δluma 58.1 |
| `drive` | — | still:sparse, mid:sparse | still cov 2.9%, Δluma 130.7 |
| `dur` | Dur | mid:off-center | still cov 43.2%, Δluma 76.5 |
| `end` | — | still:sparse | still cov 2.9%, Δluma 130.1 |
| `err` | Err | mid:off-center | still cov 37.7%, Δluma 70.7 |
| `exPre` | Ex | mid:off-center | still cov 31.6%, Δluma 77.2 |
| `famil` | Famil | mid:off-center | still cov 60.7%, Δluma 79.6 |
| `father` | — | still:sparse, mid:sparse | still cov 1.6%, Δluma 107.5 |
| `fel` | Fel | mid:off-center | still cov 29.2%, Δluma 70.9 |
| `fil` | Fil | mid:sparse | still cov 27.5%, Δluma 56.1 |
| `fish` | — | still:off-center | still cov 4.1%, Δluma 142.3 |
| `flect` | Flect | mid:off-center | still cov 61.0%, Δluma 51.5 |
| `flee` | — | still:sparse, mid:sparse | still cov 2.5%, Δluma 94.5 |
| `foolish` | — | still:near-duplicate | similar still to `chance`; still cov 7.3%, Δluma 137.7 |
| `foot` | — | still:off-center | still cov 6.6%, Δluma 142.6 |
| `form` | Form | still:off-center | still cov 24.8%, Δluma 51.5 |
| `fort` | Fort | mid:off-center | still cov 52.7%, Δluma 83.3 |
| `freeze` | — | still:near-duplicate | similar still to `flat`; still cov 4.5%, Δluma 70.6 |
| `geo` | Geo | mid:off-center | still cov 51.2%, Δluma 66.8 |
| `give` | — | still:sparse, mid:sparse | still cov 2.6%, Δluma 125.0 |
| `glac` | Glac | mid:off-center | still cov 60.1%, Δluma 100.4 |
| `graph` | Graph | mid:off-center | still cov 56.2%, Δluma 141.5 |
| `grav` | Grav | mid:off-center | still cov 35.9%, Δluma 57.9 |
| `greeting` | — | still:sparse, mid:sparse | still cov 2.2%, Δluma 129.5 |
| `grow` | — | still:sparse, still:off-center, mid:sparse | still cov 2.2%, Δluma 78.5 |
| `half` | — | still:near-duplicate | similar still to `circle`; still cov 26.1%, Δluma 128.4 |
| `herb` | Herb | mid:off-center | still cov 44.3%, Δluma 72.4 |
| `high` | — | still:sparse, mid:sparse | still cov 1.6%, Δluma 109.3 |
| `hipp` | Hipp | mid:off-center | still cov 45.6%, Δluma 61.1 |
| `honey` | — | still:sparse, mid:sparse | still cov 2.7%, Δluma 165.3 |
| `inter` | Inter | mid:off-center | still cov 77.8%, Δluma 47.8 |
| `ira` | Ira | mid:off-center | still cov 33.5%, Δluma 68.3 |
| `knot` | — | still:near-duplicate | similar still to `chance`; still cov 3.3%, Δluma 116.1 |
| `labor` | Labor | mid:off-center | still cov 41.7%, Δluma 52.7 |
| `laps` | Laps | mid:off-center | still cov 43.2%, Δluma 125.5 |
| `later` | Later | mid:off-center | still cov 42.0%, Δluma 77.4 |
| `leaf` | — | still:sparse, mid:sparse | still cov 1.8%, Δluma 155.2 |
| `lean` | — | still:sparse, mid:sparse | still cov 2.9%, Δluma 129.1 |
| `leap` | — | mid:sparse | still cov 3.1%, Δluma 73.6 |
| `length` | — | still:sparse, mid:sparse | still cov 1.4%, Δluma 93.2 |
| `liberty` | — | still:off-center, mid:off-center | still cov 3.8%, Δluma 137.9 |
| `lie` | — | still:sparse, mid:sparse | still cov 2.6%, Δluma 90.7 |
| `lift` | — | still:off-center | still cov 6.9%, Δluma 126.6 |
| `long` | Long | mid:off-center | still cov 42.4%, Δluma 61.3 |
| `love` | — | still:sparse, mid:sparse | still cov 2.2%, Δluma 130.6 |
| `luc` | Luc | mid:off-center | still cov 53.7%, Δluma 48.9 |
| `medi` | Medi | mid:off-center | still cov 42.2%, Δluma 71.4 |
| `mel` | Mel | still:near-duplicate | similar still to `ami`; still cov 48.3%, Δluma 68.2 |
| `message` | — | still:sparse, mid:sparse | still cov 2.4%, Δluma 135.1 |
| `middle` | — | mid:sparse | still cov 3.3%, Δluma 114.1 |
| `migrate` | — | still:sparse, mid:sparse | still cov 1.3%, Δluma 69.6 |
| `min` | Min | mid:off-center | still cov 38.5%, Δluma 41.2 |
| `mot` | Mot | mid:off-center | still cov 53.9%, Δluma 66.2 |
| `motion` | — | still:sparse, still:off-center, mid:off-center | still cov 2.4%, Δluma 104.2 |
| `mut` | Mut | mid:off-center | still cov 31.6%, Δluma 65.5 |
| `narr` | Narr | mid:off-center | still cov 39.6%, Δluma 69.5 |
| `needle` | — | still:sparse, mid:sparse | still cov 1.3%, Δluma 91.7 |
| `negate` | — | still:near-duplicate | similar still to `near`; still cov 6.1%, Δluma 133.0 |
| `nerve` | — | still:sparse, mid:sparse | still cov 2.5%, Δluma 89.7 |
| `new` | — | still:near-duplicate | similar still to `chance`; still cov 8.4%, Δluma 41.1 |
| `night` | — | still:sparse, mid:sparse | still cov 1.9%, Δluma 87.1 |
| `noct` | Noct | mid:off-center | still cov 53.5%, Δluma 35.0 |
| `numer` | Numer | mid:off-center | still cov 38.2%, Δluma 75.9 |
| `ocul` | Ocul | mid:sparse, mid:off-center | still cov 49.4%, Δluma 100.5 |
| `old` | — | still:sparse, mid:sparse, mid:off-center | still cov 2.6%, Δluma 70.2 |
| `one` | — | still:near-duplicate | similar still to `chance`; still cov 8.0%, Δluma 80.2 |
| `oneWho` | — | still:sparse, mid:sparse | still cov 2.1%, Δluma 121.4 |
| `ord` | Ord | mid:off-center | still cov 45.2%, Δluma 91.5 |
| `overPre` | Over | mid:off-center | still cov 33.9%, Δluma 77.0 |
| `ovi` | Ovi | mid:off-center | still cov 40.7%, Δluma 111.0 |
| `peace` | — | still:sparse, mid:sparse | still cov 2.4%, Δluma 147.9 |
| `phon` | Phon | mid:off-center | still cov 36.7%, Δluma 72.3 |
| `place` | — | still:sparse | still cov 2.5%, Δluma 106.9 |
| `plan` | Plan | mid:off-center | still cov 47.3%, Δluma 79.0 |
| `plen` | Plen | mid:off-center | still cov 45.4%, Δluma 84.4 |
| `point` | — | still:sparse, mid:sparse | still cov 2.6%, Δluma 107.2 |
| `porc` | Porc | mid:off-center | still cov 35.3%, Δluma 75.6 |
| `praise` | — | still:sparse, mid:sparse | still cov 1.9%, Δluma 95.3 |
| `press` | Press | mid:off-center | still cov 42.4%, Δluma 88.4 |
| `prim` | Prim | mid:off-center | still cov 36.4%, Δluma 63.0 |
| `prior` | — | still:near-duplicate | similar still to `before`; still cov 4.5%, Δluma 95.9 |
| `proof` | — | still:sparse, mid:sparse | still cov 2.2%, Δluma 103.1 |
| `puls` | Puls | still:off-center, mid:off-center | still cov 28.2%, Δluma 69.7 |
| `punct` | Punct | still:off-center, mid:sparse | still cov 22.5%, Δluma 47.9 |
| `quad` | Quad | mid:off-center | still cov 38.9%, Δluma 67.1 |
| `rect` | Rect | mid:off-center | still cov 36.1%, Δluma 52.9 |
| `red` | — | still:near-duplicate | similar still to `foolish`; still cov 4.5%, Δluma 143.9 |
| `ripe` | — | still:near-duplicate | similar still to `red`; still cov 4.9%, Δluma 88.0 |
| `riv` | Riv | mid:off-center | still cov 66.8%, Δluma 65.8 |
| `run` | — | still:sparse, still:off-center, mid:sparse | still cov 2.9%, Δluma 69.7 |
| `sacchar` | Sacchar | mid:off-center | still cov 35.7%, Δluma 109.4 |
| `saur` | Saur | mid:off-center | still cov 42.9%, Δluma 70.6 |
| `save` | — | mid:sparse | still cov 3.2%, Δluma 131.1 |
| `scal` | Scal | mid:off-center | still cov 36.0%, Δluma 65.2 |
| `schol` | Schol | mid:off-center | still cov 40.9%, Δluma 70.7 |
| `scope` | Scope | mid:off-center | still cov 30.2%, Δluma 73.5 |
| `search` | — | still:sparse, still:off-center, mid:sparse, mid:off-center | still cov 1.5%, Δluma 106.6 |
| `sect` | Sect | mid:off-center | still cov 43.7%, Δluma 81.7 |
| `sed` | Sed | mid:off-center | still cov 63.8%, Δluma 69.0 |
| `send` | — | still:sparse, still:off-center, mid:sparse | still cov 2.4%, Δluma 134.6 |
| `serve` | — | still:sparse, mid:sparse | still cov 2.3%, Δluma 131.9 |
| `share` | — | still:sparse, still:near-duplicate | similar still to `bee`; still cov 1.5%, Δluma 141.5 |
| `shift` | — | still:near-duplicate | similar still to `chance`; still cov 5.4%, Δluma 158.1 |
| `short` | — | mid:sparse, still:near-duplicate | similar still to `length`; still cov 3.0%, Δluma 111.0 |
| `shout` | — | still:sparse, mid:sparse | still cov 2.2%, Δluma 86.6 |
| `sleep` | — | still:near-duplicate | similar still to `beast`; still cov 14.3%, Δluma 70.3 |
| `slow` | — | still:sparse, mid:sparse | still cov 1.6%, Δluma 47.1 |
| `stick` | — | still:near-duplicate | similar still to `near`; still cov 4.5%, Δluma 152.1 |
| `stray` | — | still:sparse, mid:sparse | still cov 2.2%, Δluma 67.7 |
| `sult` | Sult | mid:off-center | still cov 50.1%, Δluma 52.9 |
| `tale` | — | still:near-duplicate | similar still to `name`; still cov 26.2%, Δluma 176.4 |
| `tard` | Tard | mid:off-center | still cov 32.7%, Δluma 69.5 |
| `taur` | Taur | mid:off-center | still cov 42.1%, Δluma 50.8 |
| `termin` | Termin | mid:off-center | still cov 44.3%, Δluma 66.6 |
| `tex` | Tex | still:near-duplicate | similar still to `gastr`; still cov 42.9%, Δluma 95.2 |
| `thanks` | — | still:sparse, mid:sparse | still cov 2.3%, Δluma 110.5 |
| `throw` | — | still:off-center | still cov 3.1%, Δluma 76.4 |
| `tie` | — | still:sparse, mid:sparse | still cov 2.5%, Δluma 119.1 |
| `together` | — | still:sparse, mid:sparse | still cov 1.8%, Δluma 136.2 |
| `tooth` | — | still:near-duplicate | similar still to `know`; still cov 7.7%, Δluma 131.4 |
| `touch` | — | still:sparse | still cov 2.8%, Δluma 92.5 |
| `trade` | — | still:sparse, mid:sparse | still cov 2.7%, Δluma 107.0 |
| `tumble` | — | still:sparse, mid:sparse | still cov 2.0%, Δluma 79.1 |
| `two` | — | still:sparse, mid:sparse | still cov 2.9%, Δluma 141.7 |
| `unPre` | Un | mid:off-center | still cov 48.4%, Δluma 79.1 |
| `und` | Und | mid:off-center | still cov 67.8%, Δluma 56.6 |
| `undo` | — | still:near-duplicate | similar still to `chance`; still cov 6.9%, Δluma 136.9 |
| `urs` | Urs | mid:off-center | still cov 62.8%, Δluma 75.0 |
| `use` | — | still:sparse, mid:sparse, still:near-duplicate | similar still to `swift`; still cov 1.9%, Δluma 147.9 |
| `val` | Val | mid:off-center | still cov 60.1%, Δluma 57.4 |
| `vol` | Vol | mid:off-center | still cov 36.7%, Δluma 60.7 |
| `walk` | — | still:sparse, still:off-center | still cov 2.4%, Δluma 82.8 |
| `weep` | — | still:near-duplicate | similar still to `praise`; still cov 3.6%, Δluma 73.6 |
| `without` | — | still:near-duplicate | similar still to `mind`; still cov 7.3%, Δluma 42.0 |
| `worth` | — | still:sparse, mid:sparse | still cov 2.8%, Δluma 110.1 |
| `wrath` | — | still:sparse, mid:sparse | still cov 1.8%, Δluma 148.3 |
| `young` | — | still:sparse, still:off-center, mid:sparse, mid:off-center | still cov 2.7%, Δluma 52.0 |

## Captures

- `contact-sheet-still-phone.png` — all scenes (still, phone thumb)

- `captures/still/` and `captures/mid/` — per-scene phone + tablet PNGs
