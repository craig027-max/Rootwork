#!/usr/bin/env python3
"""Run faster-whisper small.en over every shipped clip (QA only).

    python3 scripts/qa/whisper-qa.py OUT.jsonl [SHARD NSHARD]

Writes one JSON line per clip: {clip, kind, text}. Hear clips also get
`sound_text`, the transcript of just the middle (spoken-sound) beat.
A machine transcript only — it is not a listening test.
"""
import json, os, re, subprocess, sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parents[2]
out_path = sys.argv[1]
shard = int(sys.argv[2]) if len(sys.argv) > 2 else 0
nsh = int(sys.argv[3]) if len(sys.argv) > 3 else 1
model = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=int(os.environ.get("THREADS", "4")))


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def tr(y):
    segs, _ = model.transcribe(y, language="en", beam_size=5, condition_on_previous_text=False, vad_filter=False, temperature=0)
    return " ".join(s.text.strip() for s in segs).strip()


def gaps(path):
    err = subprocess.run(["ffmpeg", "-i", str(path), "-af", "silencedetect=noise=-35dB:d=0.35", "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(m) for m in re.findall(r"silence_start:\s*([0-9.]+)", err)]
    en = [(float(a), float(b)) for a, b in re.findall(r"silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)", err)]
    return [(s, e) for s, (e, d) in zip(st, en) if 0.45 <= d <= 1.05 and s > 0.15]


files = sorted(list((ROOT / "public/audio/hear").glob("*.mp3")) + list((ROOT / "public/audio/yes").glob("*.mp3")))
files = [f for i, f in enumerate(files) if i % nsh == shard]
done = set()
if os.path.exists(out_path):
    done = {json.loads(l)["clip"] for l in open(out_path)}
fh = open(out_path, "a")
for n, f in enumerate(files):
    clip = str(f.relative_to(ROOT))
    if clip in done:
        continue
    y = load(f)
    rec = {"clip": clip, "kind": f.parent.name, "text": tr(y)}
    if f.parent.name == "hear":
        g = gaps(f)
        if len(g) == 2:
            seg = y[int(g[0][1] * 16000) : int(g[1][0] * 16000)]
            seg = np.concatenate([np.zeros(4800, np.float32), seg, np.zeros(4800, np.float32)])
            rec["sound_text"] = tr(seg)
    fh.write(json.dumps(rec) + "\n"); fh.flush()
    if n % 50 == 0:
        print(n, rec, flush=True)
