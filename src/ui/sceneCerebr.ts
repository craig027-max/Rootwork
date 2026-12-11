/* Cerebr (brain) — a ~7s story scene: soft pink folds appear in the dark, then separate sparks
   hop from fold to fold like thoughts, a lightbulb above lights up; then three pictograms
   (cerebral, cerebrum, cerebrospinal) snap together. No words unless opts.reveal; reduced motion
   is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function brain(x: CanvasRenderingContext2D, px: number, py: number, s: number, a: number): void {
  x.fillStyle = 'rgba(245,160,190,' + a.toFixed(3) + ')';
  for (const [dx, dy, r] of [[-0.3, 0.05, 0.32], [0.3, 0.05, 0.32], [-0.12, -0.18, 0.3], [0.14, -0.18, 0.3], [0, 0.15, 0.3]] as const) {
    x.beginPath();
    x.arc(px + dx * s, py + dy * s, r * s, 0, TAU);
    x.fill();
  }
  x.strokeStyle = 'rgba(190,90,130,' + a.toFixed(3) + ')';
  x.lineWidth = Math.max(1.5, s * 0.04);
  x.beginPath();
  x.moveTo(px, py - s * 0.45);
  x.lineTo(px, py + s * 0.4);
  for (const sx of [-1, 1]) {
    x.moveTo(px + sx * s * 0.45, py - s * 0.05);
    x.quadraticCurveTo(px + sx * s * 0.25, py - s * 0.2, px + sx * s * 0.15, py + s * 0.05);
    x.moveTo(px + sx * s * 0.4, py + s * 0.2);
    x.quadraticCurveTo(px + sx * s * 0.2, py + s * 0.12, px + sx * s * 0.12, py + s * 0.3);
  }
  x.stroke();
}

function bulb(x: CanvasRenderingContext2D, px: number, py: number, s: number, on: number): void {
  if (on > 0.01) glow(x, px, py, s * 1.4, '255,230,120', 0.6 * on);
  disc(x, px, py, s * 0.4, on > 0.5 ? 'rgb(255,230,120)' : 'rgb(90,90,110)');
  x.fillStyle = 'rgb(150,150,170)';
  x.fillRect(px - s * 0.18, py + s * 0.35, s * 0.36, s * 0.25);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) brain(x, 0, 0, R * 1.3, 1);
  else if (kind === 1) {
    bulb(x, 0, -R * 0.1, R, 1);
  } else {
    brain(x, 0, -R * 0.25, R * 0.95, 1);
    x.fillStyle = 'rgb(235,235,245)';
    for (let k = 0; k < 4; k++) {
      rr(x, -R * 0.09, R * 0.12 + k * R * 0.14, R * 0.18, R * 0.1, R * 0.04);
      x.fill();
    }
  }
}

const LABELS = ['Cerebral', 'Cerebrum', 'Cerebrospinal'];
const NODES: [number, number][] = [[-0.35, 0.05], [-0.15, -0.25], [0.12, -0.22], [0.35, 0.02], [0.1, 0.22], [-0.18, 0.2]];

export const cerebr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,10,22)';
  x.fillRect(0, 0, W, H);
  const bx = W * 0.4;
  const by = H * 0.6;
  const s = H * 0.72;
  const a = smooth(tt / 0.9);
  if (a > 0.01) brain(x, bx, by, s, a);
  // sparks hop from fold to fold: each is a single separate dot
  for (let i = 0; i < 22; i++) {
    const st = 1.0 + i * 0.11;
    const u = (tt - st) / 0.5;
    if (u < 0 || u > 1) continue;
    const p = NODES[i % 6] ?? [0, 0];
    const q = NODES[(i * 5 + 2) % 6] ?? [0, 0];
    const px = bx + lerp(p[0], q[0], u) * s + (rnd(i, 1) - 0.5) * 4;
    const py = by + lerp(p[1], q[1], u) * s - Math.sin(u * Math.PI) * s * 0.12 + (rnd(i, 2) - 0.5) * 4;
    glow(x, px, py, 6 * S, '255,240,150', 0.6);
    disc(x, px, py, dot(S), 'rgb(255,245,180)');
  }
  const on = smooth((tt - 3.2) / 0.3);
  bulb(x, W * 0.78, H * 0.55, H * 0.3, on);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
