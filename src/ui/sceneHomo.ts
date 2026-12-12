/* Homo (same) — a ~7s story scene: six mystery cards lie face-down in a row; they flip over one by one showing stars, moons and hearts, and the matching pairs glow and slide together into twins while separate sparkle dots pop; then three pictograms (Homonym, Homophone, Homogeneous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function face(x: CanvasRenderingContext2D, kind: number, cx: number, cy: number, r: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,200,60)';
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU;
      const rr = i % 2 ? r * 0.45 : r;
      if (i === 0) x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      else x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    disc(x, cx, cy, r * 0.8, 'rgb(220,225,250)');
    disc(x, cx + r * 0.35, cy - r * 0.2, r * 0.7, 'rgb(90,110,190)');
  } else {
    disc(x, cx - r * 0.35, cy - r * 0.2, r * 0.45, 'rgb(240,90,120)');
    disc(x, cx + r * 0.35, cy - r * 0.2, r * 0.45, 'rgb(240,90,120)');
    x.fillStyle = 'rgb(240,90,120)';
    x.beginPath();
    x.moveTo(cx - r * 0.78, cy - r * 0.05);
    x.lineTo(cx, cy + r * 0.8);
    x.lineTo(cx + r * 0.78, cy - r * 0.05);
    x.closePath();
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (const s of [-1, 1]) {
      ell(x, s * R * 0.17, -R * 0.04, R * 0.15, R * 0.12, 'rgb(230,235,250)');
      x.fillStyle = 'rgb(230,235,250)';
      x.beginPath();
      x.moveTo(s * R * 0.12, R * 0.04);
      x.lineTo(s * R * 0.08, R * 0.2);
      x.lineTo(s * R * 0.2, R * 0.06);
      x.closePath();
      x.fill();
    }
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      x.strokeStyle = 'rgb(140,210,250)';
      x.lineWidth = Math.max(1.5, R * 0.06);
      for (let k = 1; k <= 2; k++) {
        x.beginPath();
        x.arc(s * R * 0.1, 0, R * 0.1 * k, s > 0 ? -0.9 : Math.PI - 0.9, s > 0 ? 0.9 : Math.PI + 0.9);
        x.stroke();
      }
    }
  } else {
    x.fillStyle = 'rgb(200,220,240)';
    x.fillRect(-R * 0.2, -R * 0.3, R * 0.4, R * 0.6);
    x.fillStyle = 'rgb(240,140,180)';
    x.fillRect(-R * 0.16, -R * 0.1, R * 0.32, R * 0.36);
  }
}

const LABELS = ['Homonym', 'Homophone', 'Homogeneous'];
const ORDER = [0, 1, 2, 0, 2, 1];

export const homo: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,24,48)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,110,80)';
  x.fillRect(0, H * 0.5, W, H * 0.5);
  const pair = smooth((tt - 2.8) / 0.9);
  const r = H * 0.07;
  for (let i = 0; i < 6; i++) {
    const kind = ORDER[i] ?? 0;
    const flip = smooth((tt - 0.8 - i * 0.3) / 0.25);
    const homeX = W * (0.12 + i * 0.152);
    const pairX = W * (0.24 + kind * 0.26) + (ORDER.indexOf(kind) === i ? -1 : 1) * W * 0.045;
    const cx = lerp(homeX, pairX, pair);
    const cy = H * 0.72;
    const sx = Math.abs(Math.cos(flip * Math.PI));
    x.fillStyle = flip < 0.5 ? 'rgb(120,90,200)' : 'rgb(250,248,240)';
    x.fillRect(cx - W * 0.055 * sx, cy - H * 0.17, W * 0.11 * sx, H * 0.34);
    if (flip < 0.5) disc(x, cx, cy, H * 0.03 * sx, 'rgb(170,140,240)');
    else face(x, kind, cx, cy, r * sx);
  }
  // separate sparkle dots pop as pairs meet
  if (tt > 1.6 && tt < 4.2) {
    for (let i = 0; i < 18; i++) {
      const k = ((tt - 1.6) * 0.9 + rnd(i, 1)) % 1;
      const a = rnd(i, 2) * TAU;
      const ox = W * (0.24 + (i % 3) * 0.26);
      disc(x, ox + Math.cos(a) * W * 0.1 * k, H * 0.72 + Math.sin(a) * H * 0.26 * k, dot(S), 'rgba(255,240,170,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
