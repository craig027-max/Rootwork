/* Fulg (shine) — a ~7s story scene: a plain, lumpy grey rock sits in a dark cave; a little hammer taps it, a crack runs down, and the rock splits open to reveal a hollow lined with glowing crystals that blaze with light while separate glints sparkle outward; then three pictograms (Effulgent, Refulgent, Fulgent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.14, 'rgb(255,220,100)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(x, [Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2, Math.cos(a) * R * 0.32, Math.sin(a) * R * 0.32], 'rgb(255,220,100)', Math.max(1.5, R * 0.06));
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,200,250)';
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.2);
    x.lineTo(R * 0.3, R * 0.2);
    x.lineTo(R * 0.16, R * 0.0);
    x.lineTo(-R * 0.16, R * 0.0);
    x.closePath();
    x.fill();
    for (const s of [-1, 0, 1]) line(x, [s * R * 0.1, -R * 0.06, s * R * 0.18, -R * 0.3], 'rgb(250,240,180)', Math.max(1.5, R * 0.05));
  } else {
    x.fillStyle = 'rgb(200,150,250)';
    x.beginPath();
    x.moveTo(0, -R * 0.32);
    x.lineTo(R * 0.2, -R * 0.08);
    x.lineTo(0, R * 0.32);
    x.lineTo(-R * 0.2, -R * 0.08);
    x.closePath();
    x.fill();
    line(x, [-R * 0.2, -R * 0.08, R * 0.2, -R * 0.08], 'rgb(240,220,255)', Math.max(1, R * 0.04));
  }
}

const LABELS = ['Effulgent', 'Refulgent', 'Fulgent'];

export const fulg: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(16, 40, smooth((tt - 2.2) / 0.8))) + ',' + Math.round(lerp(16, 30, smooth((tt - 2.2) / 0.8))) + ',' + Math.round(lerp(26, 60, smooth((tt - 2.2) / 0.8))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(50,45,55)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const cx = W * 0.5;
  const cy = H * 0.72;
  const r = H * 0.17;
  const split = smooth((tt - 2.0) / 0.6);
  const glow = split * (0.85 + 0.15 * Math.sin(tt * 5));
  if (glow > 0) disc(x, cx, cy, r * (1.0 + 0.6 * glow), 'rgba(200,170,255,' + (0.18 * glow).toFixed(3) + ')');
  // two halves of the rock moving apart
  for (const s of [-1, 1]) {
    const ox = cx + s * split * W * 0.07;
    x.fillStyle = 'rgb(120,115,125)';
    x.beginPath();
    x.moveTo(ox, cy - r);
    x.quadraticCurveTo(ox + s * r * 1.3, cy - r * 0.8, ox + s * r * 1.1, cy + r * 0.2);
    x.quadraticCurveTo(ox + s * r * 0.9, cy + r, ox, cy + r);
    x.closePath();
    x.fill();
    if (split > 0) {
      x.fillStyle = 'rgb(70,50,90)';
      x.beginPath();
      x.ellipse(ox + s * r * 0.15, cy, r * 0.5, r * 0.75, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5);
      x.fill();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i / 4) * Math.PI;
        const px = ox + s * (r * 0.15 + Math.cos(a) * r * 0.42);
        const py = cy + Math.sin(a) * r * 0.62;
        x.fillStyle = i % 2 === 0 ? 'rgb(220,190,255)' : 'rgb(180,140,250)';
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px - s * r * 0.36 * glow, py - r * 0.1);
        x.lineTo(px - s * r * 0.36 * glow, py + r * 0.1);
        x.closePath();
        x.fill();
      }
    }
  }
  // big glowing crystal cluster revealed between the halves
  if (split > 0) {
    const cols = ['rgb(230,205,255)', 'rgb(190,150,255)', 'rgb(250,240,255)'];
    for (let i = 0; i < 3; i++) {
      const ox = cx + (i - 1) * W * 0.035 * split;
      const hgt = r * (i === 1 ? 1.25 : 0.9) * glow;
      const wd = W * 0.022;
      x.fillStyle = cols[i] ?? 'rgb(230,205,255)';
      x.beginPath();
      x.moveTo(ox, cy + r * 0.7 - hgt * 1.5);
      x.lineTo(ox + wd, cy + r * 0.7 - hgt * 1.1);
      x.lineTo(ox + wd, cy + r * 0.7);
      x.lineTo(ox - wd, cy + r * 0.7);
      x.lineTo(ox - wd, cy + r * 0.7 - hgt * 1.1);
      x.closePath();
      x.fill();
    }
  }
  // crack forming before the split
  const crack = smooth((tt - 1.2) / 0.7);
  if (crack > 0 && split <= 0) line(x, [cx, cy - r, cx + r * 0.08, cy - r * 0.5, cx - r * 0.06, cy - r * 0.5 + crack * r * 0.5, cx + r * 0.05, cy - r * 0.5 + crack * r * 1.5], 'rgb(250,230,255)', Math.max(1.5, H * 0.015));
  // hammer taps
  if (tt < 2.0) {
    const tap = Math.max(0, Math.sin(tt * 7));
    const hx = cx + W * 0.13;
    const hy = cy - r - H * 0.02 - tap * H * 0.1;
    line(x, [hx, hy, hx + W * 0.08, hy - H * 0.12], 'rgb(160,110,70)', Math.max(2, H * 0.025));
    x.fillStyle = 'rgb(170,175,190)';
    x.fillRect(hx - W * 0.03, hy - H * 0.035, W * 0.05, H * 0.06);
  }
  // glints sparkle outward as separate dots
  if (tt > 0.8 && tt < 4.6) {
    for (let i = 0; i < 18; i++) {
      const k = tt < 2.0 ? ((tt - 0.8) * 2 + rnd(i, 1)) % 1 * 0.4 : ((tt - 2.0) * 0.8 + rnd(i, 1)) % 1;
      const a = (i / 18) * TAU + rnd(i, 2);
      disc(x, cx + Math.cos(a) * W * 0.25 * k, cy + Math.sin(a) * H * 0.3 * k, dot(S), 'rgba(240,225,255,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
