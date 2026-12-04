#!/usr/bin/env python3
"""Measure which syllable of a Hear clip's spoken-sound beat is stressed.

Needs praat-parselmouth, numpy and ffmpeg (QA only, not an app dependency).

    python3 scripts/qa/measure-stress.py clip.mp3 SYLLABLE_COUNT
    python3 scripts/qa/measure-stress.py --all [--out scripts/qa/stress-qa.csv]

Method (absolute scoring, not z-scores over two syllables):
  1. Cut the middle beat (spoken sound) out of the clip between the two
     ~0.6s baker gaps.
  2. Split it into N syllable nuclei from the Praat intensity contour: the N
     highest intensity peaks, with the cut points at the deepest valley
     between neighbouring peaks.
  3. Per syllable take the absolute F0 peak (semitones re 100 Hz) and the peak
     intensity (dB). score = F0 peak (st) + intensity peak (dB), equal weight.
     The highest score is the measured stressed syllable.
This is a machine measurement, not a listening test.
"""
from __future__ import annotations

import argparse
import csv
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
CLIPS = ROOT / "public" / "audio" / "hear"
DATA = ROOT / "src" / "data" / "roots.data.ts"
ROW = re.compile(r"\{\s*t:(\d+)\s*,\s*root:'([^']+)'\s*,\s*say:'([^']+)'")
SR = 16000


def pcm(path: Path) -> np.ndarray:
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(out, np.float32)


def sound_beat(path: Path, y: np.ndarray) -> tuple[float, float]:
    """Return (start, end) seconds of the middle beat using ffmpeg silencedetect."""
    err = subprocess.run(
        ["ffmpeg", "-i", str(path), "-af", "silencedetect=noise=-35dB:d=0.35", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    starts = [float(m) for m in re.findall(r"silence_start:\s*([0-9.]+)", err)]
    ends = [(float(a), float(b)) for a, b in re.findall(r"silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)", err)]
    gaps = [(s, e) for s, (e, d) in zip(starts, ends) if 0.45 <= d <= 1.05 and s > 0.15]
    if len(gaps) != 2:
        raise ValueError(f"expected 2 baker gaps, found {len(gaps)}")
    return gaps[0][1], gaps[1][0]


def measure_array(y: np.ndarray, n: int) -> dict:
    import parselmouth

    snd = parselmouth.Sound(y.astype(np.float64), SR)
    inten = snd.to_intensity(minimum_pitch=100, time_step=0.01)
    t = inten.xs()
    db = inten.values[0]
    k = np.ones(5) / 5
    sm = np.convolve(db, k, mode="same")
    peak_idx = [i for i in range(1, len(sm) - 1) if sm[i] >= sm[i - 1] and sm[i] > sm[i + 1] and sm[i] > sm.max() - 25]
    # keep the n strongest peaks that are >= 80 ms apart
    peak_idx.sort(key=lambda i: -sm[i])
    chosen: list[int] = []
    for i in peak_idx:
        if all(abs(i - j) >= 8 for j in chosen):
            chosen.append(i)
        if len(chosen) == n:
            break
    chosen.sort()
    exact = len(chosen) == n
    if not exact:
        voiced = np.where(sm > sm.max() - 25)[0]
        lo, hi = (voiced[0], voiced[-1]) if len(voiced) else (0, len(sm) - 1)
        chosen = [int(lo + (hi - lo) * (j + 0.5) / n) for j in range(n)]
    cuts = [0]
    for a, b in zip(chosen, chosen[1:]):
        cuts.append(a + int(np.argmin(sm[a : b + 1])))
    cuts.append(len(sm))
    pitch = snd.to_pitch(time_step=0.01, pitch_floor=75, pitch_ceiling=500)
    pt = pitch.xs()
    f0 = pitch.selected_array["frequency"]
    sylls = []
    for j in range(n):
        t0, t1 = t[cuts[j]], t[min(cuts[j + 1], len(t) - 1)]
        m = (pt >= t0) & (pt <= t1) & (f0 > 0)
        st = float(np.max(12 * np.log2(f0[m] / 100.0))) if m.any() else float("nan")
        seg = sm[cuts[j] : cuts[j + 1]]
        peak_db = float(seg.max()) if len(seg) else float("nan")
        sylls.append({"f0_st": st, "db": peak_db, "dur": float(t1 - t0)})
    scores = [s["f0_st"] + s["db"] if not np.isnan(s["f0_st"]) else -1e9 for s in sylls]
    return {"stressed": int(np.argmax(scores)) + 1, "sylls": sylls, "scores": scores, "exact_nuclei": exact}


def measure_clip(path: Path, n: int) -> dict:
    y = pcm(path)
    a, b = sound_beat(path, y)
    seg = y[int(a * SR) : int(b * SR)]
    return measure_array(seg, n)


def parse_guides() -> list[tuple[int, str, str]]:
    return [(int(t), r, s) for t, r, s in ROW.findall(DATA.read_text(encoding="utf-8"))]


def guide_stress(say: str) -> tuple[int, int]:
    syl = [s for s in re.split(r"[-·•\s]+", say) if s]
    caps = [i for i, s in enumerate(syl) if s == s.upper() and any(c.isalpha() for c in s)]
    return (caps[0] + 1 if caps else 0), len(syl)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("clip", nargs="?")
    ap.add_argument("n", nargs="?", type=int)
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--out", default=str(ROOT / "scripts" / "qa" / "stress-qa.csv"))
    ap.add_argument("--asr", help="jsonl of whisper-qa.py transcripts ({clip, text, sound_text}) to merge into the CSV")
    args = ap.parse_args()
    if not args.all:
        r = measure_clip(Path(args.clip), args.n)
        print(r)
        return
    asr = {}
    if args.asr:
        import json
        for line in open(args.asr, encoding="utf-8"):
            d = json.loads(line)
            asr[d["clip"]] = d
    rows = []
    for _tier, root, say in parse_guides():
        want, n = guide_stress(say)
        cid = root.lower()
        path = CLIPS / f"{cid}.mp3"
        clip = f"public/audio/hear/{cid}.mp3"
        if n < 2:
            continue
        try:
            r = measure_clip(path, n)
            got, ok, ex = r["stressed"], r["stressed"] == want, r["exact_nuclei"]
        except Exception as e:  # noqa: BLE001
            got, ok, ex = 0, False, False
            print(f"{cid}: {e}", file=sys.stderr)
        rows.append({"clip": clip, "root": root, "guide": say, "syllables": n,
                     "guide_stressed_syllable": want,
                     "transcript_full": asr.get(clip, {}).get("text", ""),
                     "transcript_sound_beat": asr.get(clip, {}).get("sound_text", ""),
                     "measured_stressed_syllable": got, "nuclei_found": ex, "match": ok})
    with open(args.out, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        w.writeheader(); w.writerows(rows)
    ok = sum(r["match"] for r in rows)
    print(f"{ok}/{len(rows)} multi-syllable clips match the guide stress")
    for r in rows:
        if not r["match"]:
            print("MISMATCH", r["root"], r["guide"], "measured", r["measured_stressed_syllable"])


if __name__ == "__main__":
    main()
