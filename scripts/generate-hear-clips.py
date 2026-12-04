#!/usr/bin/env python3
"""Bake short neural hear clips for Wondral Words.

Run from the repo root (not on the phone, not at app runtime):

    python3 scripts/generate-hear-clips.py
    python3 scripts/generate-hear-clips.py --tier 1

Uses Microsoft Edge neural TTS (en-US-JennyNeural) at generation time only.
Clips ship as static mp3s; Hear never calls a TTS API.
"""

from __future__ import annotations

import argparse
import asyncio
import re
import subprocess
import sys
import tempfile
from pathlib import Path

def _edge_tts():
    try:
        import edge_tts
    except ImportError:
        sys.stderr.write("Install edge-tts first: pip3 install edge-tts\n")
        sys.exit(1)
    return edge_tts

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src" / "data" / "roots.data.ts"
OUT_DIR = ROOT / "public" / "audio" / "hear"
MANIFEST = ROOT / "src" / "core" / "hearClips.ts"

VOICE = "en-US-JennyNeural"
RATE = "-12%"
# Keep in lockstep with HEAR_BEAT_PAUSE in src/core/speak.ts.
# Jenny ignores extra periods / ellipses / newlines; the baker splits on this
# mark and inserts HEAR_BEAT_GAP_S of silence so name / sound / letters stay
# separate even when they sound alike (Geo / jee oh).
HEAR_BEAT_PAUSE = "…"
HEAR_BEAT_GAP_S = 0.6
# Drop leading / trailing pad on each beat so the inserted gap is the pause.
BEAT_TRIM_AF = (
    "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-35dB,"
    "areverse,"
    "silenceremove=start_periods=1:start_silence=0.08:start_threshold=-35dB,"
    "areverse,"
    "aformat=sample_fmts=fltp:sample_rates=24000:channel_layouts=mono"
)
ROW = re.compile(r"\{\s*t:(\d+)\s*,\s*root:'([^']+)'\s*,\s*say:'([^']+)'")

# --- Stress in the spoken sound beat -------------------------------------
# The card guide marks stress with capitals (BY-oh, muh-TUR, suh-LOOT).
# Jenny never sees capitals: the guide is lowercased and space-joined, and
# uppercasing a syllable makes her spell it out (TUR -> T-U-R). edge-tts
# also rejects custom SSML, so stress can only be steered with plain text,
# punctuation, and the per-call rate / pitch / volume parameters.
#
# Catalog fact (parsed from the guides, not hand-listed): ~144 multi-syllable
# roots stress the FIRST syllable and Jenny already does that by default, so
# those clips are left exactly as they were. Only a guide whose capitals sit
# on a later syllable gets special handling:
#
#   * Comma form (default for non-initial stress): a comma before the stressed
#     syllable ("muh, tur"). Measured fix for Matur (muh-TUR).
#   * Rate-split baking (STRESS_SPLIT_ROOTS): the comma did not move Salut
#     (suh-LOOT), so each syllable is its own edge-tts call. Unstressed
#     syllables end in "." at STRESS_SPLIT_UNSTRESSED (faster, lower, softer);
#     the stressed syllable ends in "!" at STRESS_SPLIT_STRESSED (slower).
#     They are joined with STRESS_SPLIT_GAP_S of silence.
#
# Keep the comma form in lockstep with stressedPronunciation() in
# src/core/speak.ts. Check results with scripts/qa/measure-stress.py.
STRESS_COMMA = ","
STRESS_SPLIT_ROOTS = frozenset({"salut"})
STRESS_SPLIT_GAP_S = 0.08
STRESS_SPLIT_UNSTRESSED = {"rate": "+25%", "pitch": "-20Hz", "volume": "-20%", "end": "."}
STRESS_SPLIT_STRESSED = {"rate": "-25%", "pitch": "+0Hz", "volume": "+0%", "end": "!"}


# Keep in lockstep with NAME_SPOKEN in src/core/speak.ts.
# Jenny expands bare abbreviations (Sat→Saturday, Oct→October, …) and
# reads trailing dashes as "dash"; these replace only the name beat.
NAME_SPOKEN = {
    "sat": "sat",
    "dec": "deck",
    "co": "koe",
    "sept": "sept",
    "oct": "ahkt",
    "mar": "mar",
    "aug": "ogg",
    "nov": "nahv",
    "an-": "an",
    "in-": "in",
    "arch": "ark",
    "luc": "loose",
}

# Keep in lockstep with SPEAKABLE_SYLLABLES in src/core/speak.ts.
SPEAKABLE_SYLLABLES = {
    "ag": "agg",
    "aug": "ogg",
    "awd": "awed",
    "by": "bye",
    "dont": "dahnt",
    "dook": "duke",
    "dy": "dye",
    "dek": "deck",
    "dij": "didge",
    "ek": "eck",
    "fak": "fack",
    "fil": "fill",
    "fiz": "fizz",
    "floo": "flu",
    "foh": "foe",
    "fohn": "fone",
    "fren": "frenn",
    "gon": "gone",
    "gr": "gruh",
    "heks": "hex",
    "hy": "high",
    "ih": "ihh",
    "ik": "ick",
    "im": "ihm",
    "jood": "jude",
    "joor": "jure",
    "kak": "cack",
    "kal": "cal",
    "kap": "cap",
    "klood": "clued",
    "kog": "cog",
    "koh": "koe",
    "kon": "con",
    "koz": "kahz",
    "krohm": "chrome",
    "kwod": "quad",
    "loh": "low",
    "lohk": "loke",
    "mil": "mill",
    "moht": "moat",
    "nawt": "naught",
    "nayt": "nate",
    "og": "ogg",
    "om": "ahm",
    "os": "oss",
    "pol": "pahl",
    "poz": "pahz",
    "pree": "pree",
    "proh": "pro",
    "rekt": "rect",
    "ses": "sess",
    "sfeer": "sphere",
    "siv": "sieve",
    "skohp": "scope",
    "sof": "soff",
    "som": "sahm",
    "soo": "sue",
    "sur": "sir",
    "sy": "sigh",
    "syke": "sike",
    "syne": "sign",
    "tek": "tech",
    "ter": "tur",
    "than": "thann",
    "tr": "truh",
    "vohk": "voke",
    "vyt": "vite",
    "yoo": "you",
    "zoh": "zoe",
    "flor": "floor",
    "herb": "hurb",
    "klor": "clore",
    "nokt": "knocked",
    "sor": "sore",
    "syz": "size",
    "vor": "vore",
    "pak": "pack",
    "dok": "dock",
    "skol": "skole",
    "vy": "vye",
    "korn": "corn",
    "lact": "lacked",
    "sak": "sack",
    "kand": "canned",
    "kus": "cuss",
    "fyoom": "fume",
    "teks": "tex",
    "plik": "plick",
    "sinkt": "sinct",
    "strikt": "strict",
    "tekt": "tect",
    "punkt": "punct",
    "lig": "ligg",
    "kyoor": "cure",
    "vak": "vack",
    "klar": "klahr",
    "klam": "clam",
    "myoot": "mute",
    "noo": "new",
    "merk": "murk",
    "dig": "digg",
    "dohl": "dole",
    "duls": "dulse",
    "fulg": "fulg",
    "lood": "lude",
    "nye": "nigh",
    "swah": "swah",
    "vurd": "verd",
    "veer": "veer",
    "kwee": "kwee",
    "roob": "rube",
    "suh": "suh",
    "oct": "ahkt",
    "nov": "nahv",
}


def letter_names(root: str) -> str:
    # Keep in lockstep with letterNames() in src/core/speak.ts.
    return " ".join(f"{ch.upper()}." for ch in root if ch.isalpha())


def speakable_pronunciation(say: str) -> str:
    # Keep in lockstep with speakablePronunciation() in src/core/speak.ts.
    # Lowercase syllables a kid would hear. Hyphens become pauses (spaces).
    spoken = re.sub(r"[·•]", "-", say)
    spoken = re.sub(r"\s+", " ", spoken).strip()
    if not spoken:
        return ""
    parts = []
    for part in re.split(r"[-\s]+", spoken):
        if not part:
            continue
        key = part.lower()
        parts.append(SPEAKABLE_SYLLABLES.get(key, key))
    return " ".join(parts)


def guide_syllables(say: str) -> list[str]:
    # Keep in lockstep with guideSyllables() in src/core/speak.ts.
    spoken = re.sub(r"[·•]", "-", say)
    return [part for part in re.split(r"[-\s]+", spoken.strip()) if part]


def stressed_index(say: str) -> int:
    # Keep in lockstep with stressedSyllableIndex() in src/core/speak.ts.
    # Index of the one all-capital syllable, or -1 (no / ambiguous marking,
    # or a one-syllable guide).
    parts = guide_syllables(say)
    if len(parts) < 2:
        return -1
    caps = [
        i
        for i, part in enumerate(parts)
        if part == part.upper() and any(ch.isalpha() for ch in part)
    ]
    return caps[0] if len(caps) == 1 else -1


def spoken_syllables(say: str) -> list[str]:
    return [
        SPEAKABLE_SYLLABLES.get(part.lower(), part.lower())
        for part in guide_syllables(say)
    ]


def has_noninitial_stress(say: str) -> bool:
    return stressed_index(say) > 0


def stressed_pronunciation(say: str) -> str:
    # Keep in lockstep with stressedPronunciation() in src/core/speak.ts.
    # Non-initial stress: comma before the stressed syllable ("muh, tur").
    # Everything else: the plain lowercase guide, byte-for-byte as before.
    idx = stressed_index(say)
    if idx <= 0:
        return speakable_pronunciation(say)
    out = ""
    for i, syl in enumerate(spoken_syllables(say)):
        if i == idx:
            out = f"{out}{STRESS_COMMA} {syl}"
        else:
            out = f"{out} {syl}" if out else syl
    return out


def spoken_name(root: str) -> str:
    # Keep in lockstep with spokenName() in src/core/speak.ts.
    return NAME_SPOKEN.get(root.strip().lower(), root)


def utterance_text(root: str, say: str) -> str:
    # Keep in lockstep with utteranceText() in src/core/speak.ts.
    # `{spoken name}. … {spoken sound}. … The letters {A. B. C.}` — not raw card say.
    name = spoken_name(root)
    spoken = stressed_pronunciation(say)
    letters = letter_names(root)
    if not spoken:
        return f"{name}. {HEAR_BEAT_PAUSE} The letters {letters}"
    return (
        f"{name}. {HEAR_BEAT_PAUSE} {spoken}. {HEAR_BEAT_PAUSE} The letters {letters}"
    )


def utterance_beats(text: str) -> list[str]:
    return [part.strip() for part in text.split(HEAR_BEAT_PAUSE) if part.strip()]


def parse_roots() -> list[tuple[int, str, str, str]]:
    text = DATA.read_text(encoding="utf-8")
    rows: list[tuple[int, str, str, str]] = []
    for match in ROW.finditer(text):
        tier = int(match.group(1))
        root = match.group(2)
        say = match.group(3)
        rows.append((tier, root, say, root.lower()))
    if not rows:
        raise SystemExit(f"No roots parsed from {DATA}")
    return rows


def write_manifest(ids: list[str]) -> None:
    listed = ",\n".join(f"  '{i}'" for i in ids)
    MANIFEST.write_text(
        f"""/**
 * Root ids that ship a baked hear clip at `public/audio/hear/{{id}}.mp3`.
 *
 * Regenerated by `scripts/generate-hear-clips.py` — do not hand-edit the set.
 * Hear never falls back to Web Speech when an id is missing.
 */
export const HEAR_CLIP_VOICE = '{VOICE}';

export const HEAR_CLIP_IDS: ReadonlySet<string> = new Set([
{listed},
]);
""",
        encoding="utf-8",
    )


def stitch_beats(paths: list[Path], dest: Path) -> None:
    if not paths:
        raise ValueError("no beats to stitch")
    if len(paths) == 1:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(paths[0]),
                "-af",
                BEAT_TRIM_AF,
                "-codec:a",
                "libmp3lame",
                "-b:a",
                "48k",
                "-ac",
                "1",
                "-ar",
                "22050",
                str(dest),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        return

    inputs: list[str] = []
    for path in paths:
        inputs.extend(["-i", str(path)])
    parts = [
        f"[{i}:a]{BEAT_TRIM_AF}[a{i}]" for i in range(len(paths))
    ]
    silences = [
        f"anullsrc=r=24000:cl=mono:d={HEAR_BEAT_GAP_S}[s{i}]"
        for i in range(len(paths) - 1)
    ]
    concat_in = ""
    concat_n = 0
    for i in range(len(paths)):
        concat_in += f"[a{i}]"
        concat_n += 1
        if i < len(paths) - 1:
            concat_in += f"[s{i}]"
            concat_n += 1
    filt = ";".join(silences + parts) + f";{concat_in}concat=n={concat_n}:v=0:a=1[out]"
    tmp = dest.with_suffix(".tmp.mp3")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            *inputs,
            "-filter_complex",
            filt,
            "-map",
            "[out]",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "48k",
            "-ac",
            "1",
            "-ar",
            "22050",
            str(tmp),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    tmp.replace(dest)


async def _save_beat(text: str, dest: Path, sem: asyncio.Semaphore) -> None:
    edge_tts = _edge_tts()
    last_error: Exception | None = None
    for attempt in range(3):
        try:
            async with sem:
                await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(dest))
            return
        except Exception as error:  # noqa: BLE001 — retry transient Edge TTS drops
            last_error = error
            await asyncio.sleep(1.5 * (attempt + 1))
    raise last_error if last_error else RuntimeError("beat bake failed")


async def _save_syllable(
    text: str, dest: Path, sem: asyncio.Semaphore, cfg: dict[str, str]
) -> None:
    edge_tts = _edge_tts()
    last_error: Exception | None = None
    for attempt in range(3):
        try:
            async with sem:
                await edge_tts.Communicate(
                    f"{text}{cfg['end']}",
                    VOICE,
                    rate=cfg["rate"],
                    pitch=cfg["pitch"],
                    volume=cfg["volume"],
                ).save(str(dest))
            return
        except Exception as error:  # noqa: BLE001 — retry transient Edge TTS drops
            last_error = error
            await asyncio.sleep(1.5 * (attempt + 1))
    raise last_error if last_error else RuntimeError("syllable bake failed")


def join_syllables(paths: list[Path], dest: Path) -> None:
    # Trim each syllable, then join with STRESS_SPLIT_GAP_S of silence.
    inputs: list[str] = []
    for path in paths:
        inputs.extend(["-i", str(path)])
    parts = [f"[{i}:a]{BEAT_TRIM_AF}[a{i}]" for i in range(len(paths))]
    gaps = [
        f"anullsrc=r=24000:cl=mono:d={STRESS_SPLIT_GAP_S}[g{i}]"
        for i in range(len(paths) - 1)
    ]
    chain = ""
    for i in range(len(paths)):
        chain += f"[a{i}]"
        if i < len(paths) - 1:
            chain += f"[g{i}]"
    filt = ";".join(gaps + parts) + f";{chain}concat=n={2 * len(paths) - 1}:v=0:a=1[out]"
    subprocess.run(
        [
            "ffmpeg", "-y", *inputs, "-filter_complex", filt, "-map", "[out]",
            "-ar", "24000", "-ac", "1", str(dest),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )


async def bake_split_sound(
    say: str, dest: Path, sem: asyncio.Semaphore, tmp: Path
) -> None:
    # Rate-split baking: one edge-tts call per syllable (see STRESS_SPLIT_*).
    idx = stressed_index(say)
    paths = []
    for i, syl in enumerate(spoken_syllables(say)):
        raw = tmp / f"syl{i}.mp3"
        cfg = STRESS_SPLIT_STRESSED if i == idx else STRESS_SPLIT_UNSTRESSED
        await _save_syllable(syl, raw, sem, cfg)
        paths.append(raw)
    join_syllables(paths, dest)


async def bake_one(
    root: str, say: str, dest: Path, sem: asyncio.Semaphore
) -> str:
    text = utterance_text(root, say)
    beats = utterance_beats(text)
    split_sound = root.strip().lower() in STRESS_SPLIT_ROOTS and has_noninitial_stress(say)
    with tempfile.TemporaryDirectory() as tmp:
        paths = []
        for index, beat in enumerate(beats):
            ext = "wav" if (split_sound and index == 1) else "mp3"
            raw = Path(tmp) / f"beat{index}.{ext}"
            if split_sound and index == 1:
                await bake_split_sound(say, raw, sem, Path(tmp))
            else:
                await _save_beat(beat, raw, sem)
            paths.append(raw)
        stitch_beats(paths, dest)
    return text


async def main() -> None:
    parser = argparse.ArgumentParser(description="Bake neural hear clips")
    parser.add_argument(
        "--tier",
        type=int,
        action="append",
        help="Only these tiers (repeatable). Default: all catalog roots.",
    )
    parser.add_argument("--force", action="store_true", help="Regenerate existing files")
    parser.add_argument(
        "--only",
        action="append",
        help="Bake only these clip ids (repeatable; implies overwrite). "
        "The manifest still lists every catalog root.",
    )
    parser.add_argument(
        "--noninitial-stress",
        action="store_true",
        help="Bake only roots whose guide stresses a non-first syllable.",
    )
    parser.add_argument(
        "--list",
        action="store_true",
        help="Print every Hear line (id + utterance) and exit.",
    )
    args = parser.parse_args()

    rows = parse_roots()
    if args.tier:
        wanted = set(args.tier)
        rows = [r for r in rows if r[0] in wanted]
    if not rows:
        raise SystemExit("No roots matched --tier")

    if args.list:
        for _tier, root, say, clip_id in rows:
            print(f"- `{clip_id}`: {utterance_text(root, say)}")
        return

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(4)
    jobs = []
    ids: list[str] = []
    for _tier, root, say, clip_id in rows:
        ids.append(clip_id)
        dest = OUT_DIR / f"{clip_id}.mp3"
        if args.noninitial_stress and not has_noninitial_stress(say):
            continue
        if args.only and clip_id not in args.only:
            continue
        keep = dest.exists() and dest.stat().st_size > 500
        if keep and not (args.force or args.only or args.noninitial_stress):
            continue
        jobs.append(bake_one(root, say, dest, sem))

    if jobs:
        print(f"Generating {len(jobs)} clip(s) with {VOICE}…")
        await asyncio.gather(*jobs)
    else:
        print("All requested clips already exist.")

    # Manifest lists every file we intend to ship for this run, including
    # clips that were already on disk.
    write_manifest(ids)
    # After clips change, refresh currentTime splits (does not re-bake):
    #   python3 scripts/measure-hear-beats.py
    sizes = [p.stat().st_size for p in OUT_DIR.glob("*.mp3")]
    total = sum(sizes)
    print(
        f"Wrote {len(ids)} id(s) to {MANIFEST.relative_to(ROOT)}; "
        f"{len(sizes)} mp3s, {total / 1024:.0f} KB"
    )


if __name__ == "__main__":
    asyncio.run(main())
