/* Gen (birth) — a ~7s story scene: a lone speckled egg sits in a straw nest; it wobbles, a crack zigzags across it, and it bursts open with separate shell-bit dots as a fluffy chick pops up and flaps; then three pictograms (Generate, Genesis, Genetics) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.2, 0, R * 0.12, 'rgb(250,200,90)');
    line(x, [-R * 0.05, 0, R * 0.15, 0], 'rgb(220,225,240)', Math.max(1.4, R * 0.06));
    line(x, [R * 0.05, -R * 0.1, R * 0.15, 0, R * 0.05, R * 0.1], 'rgb(220,225,240)', Math.max(1.4, R * 0.06));
    disc(x, R * 0.3, -R * 0.15, R * 0.08, 'rgb(250,200,90)');
    disc(x, R * 0.3, R * 0.15, R * 0.08, 'rgb(250,200,90)');
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.12, 'rgb(255,250,220)');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      line(x, [Math.cos(a) * R * 0.18, Math.sin(a) * R * 0.18, Math.cos(a) * R * 0.42, Math.sin(a) * R * 0.42], 'rgba(255,240,170,0.9)', Math.max(1, R * 0.04));
    }
  } else {
    const p1: number[] = [];
    const p2: number[] = [];
    for (let i = 0; i <= 10; i++) {
      const y = -R * 0.42 + i * R * 0.084;
      p1.push(Math.sin(i * 0.8) * R * 0.2, y);
      p2.push(-Math.sin(i * 0.8) * R * 0.2, y);
      if (i % 2 === 0) line(x, [Math.sin(i * 0.8) * R * 0.2, y, -Math.sin(i * 0.8) * R * 0.2, y], 'rgb(160,170,190)', Math.max(1, R * 0.04));
    }
    line(x, p1, 'rgb(120,200,250)', Math.max(1.4, R * 0.06));
    line(x, p2, 'rgb(250,150,120)', Math.max(1.4, R * 0.06));
  }
}

const LABELS = ['Generate', 'Genesis', 'Genetics'];

export const gen: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,30,44)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,120,70)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  const cx = W * 0.5;
  const ny = H * 0.82;
  const wob = tt > 0.6 && tt < 1.8 ? Math.sin(tt * 22) * 0.18 * Math.min(1, (tt - 0.6) * 2) : 0;
  const pop = tt > 2.2;
  // nest back
  ell(x, cx, ny, W * 0.16, H * 0.08, 'rgb(170,130,70)');
  if (!pop) {
    x.save();
    x.translate(cx, ny - H * 0.1);
    x.rotate(wob);
    ell(x, 0, 0, H * 0.1, H * 0.14, 'rgb(245,235,215)');
    for (let i = 0; i < 4; i++) disc(x, (rnd(i, 1) - 0.5) * H * 0.12, (rnd(i, 2) - 0.5) * H * 0.18, H * 0.015, 'rgb(190,160,120)');
    const crack = smooth((tt - 1.2) / 0.8);
    if (crack > 0) {
      const pts: number[] = [];
      const n = Math.max(2, Math.floor(7 * crack));
      for (let i = 0; i < n; i++) pts.push(-H * 0.1 + i * H * 0.033, i % 2 ? -H * 0.02 : H * 0.02);
      line(x, pts, 'rgb(120,90,60)', Math.max(1.5, H * 0.012));
    }
    x.restore();
  } else {
    const up = smooth((tt - 2.2) / 0.4);
    const cy = ny - H * 0.08 - up * H * 0.08;
    // shell halves
    x.fillStyle = 'rgb(245,235,215)';
    x.beginPath();
    x.arc(cx, ny - H * 0.04, H * 0.1, 0, Math.PI);
    x.closePath();
    x.fill();
    disc(x, cx, cy, H * 0.09, 'rgb(250,220,80)');
    const flap = Math.sin(tt * 18) * H * 0.03;
    ell(x, cx - H * 0.1, cy + H * 0.01 - flap * 0.5, H * 0.04, H * 0.025, 'rgb(250,205,60)');
    ell(x, cx + H * 0.1, cy + H * 0.01 + flap * 0.5, H * 0.04, H * 0.025, 'rgb(250,205,60)');
    disc(x, cx - H * 0.03, cy - H * 0.03, H * 0.012, 'rgb(20,20,20)');
    disc(x, cx + H * 0.03, cy - H * 0.03, H * 0.012, 'rgb(20,20,20)');
    x.fillStyle = 'rgb(250,140,40)';
    x.beginPath();
    x.moveTo(cx - H * 0.02, cy);
    x.lineTo(cx + H * 0.02, cy);
    x.lineTo(cx, cy + H * 0.03);
    x.closePath();
    x.fill();
    for (let i = 0; i < 28; i++) {
      const k = tt - 2.2 - rnd(i, 3) * 0.2;
      if (k < 0 || k > 1.2) continue;
      const a = -Math.PI * (0.1 + 0.8 * rnd(i, 4));
      const v = H * (0.3 + 0.3 * rnd(i, 5));
      disc(x, cx + Math.cos(a) * v * k * 1.5, Math.max(H * 0.36, ny - H * 0.12 + Math.sin(a) * v * k + k * k * H * 0.4), dot(S), 'rgba(245,235,215,' + (1 - k / 1.2).toFixed(3) + ')');
    }
  }
  // nest front
  ell(x, cx, ny + H * 0.03, W * 0.15, H * 0.05, 'rgb(190,150,80)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
