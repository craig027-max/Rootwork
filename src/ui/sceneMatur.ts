/* Matur (ripe) — a ~7s story scene: a small hard green fruit hangs on a vine in the dark; the sun
   comes up, the fruit swells and blushes from green to gold to deep red, a bee buzzes by, and a
   shimmer of separate sparkles says it's ready to pick; then three pictograms (Mature, Immature,
   Premature) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(120,85,55)';
    x.fillRect(-R * 0.08, 0, R * 0.16, R * 0.55);
    disc(x, 0, -R * 0.15, R * 0.42, 'rgb(70,170,80)');
    disc(x, -R * 0.15, -R * 0.2, R * 0.08, 'rgb(240,80,80)');
    disc(x, R * 0.18, -R * 0.05, R * 0.08, 'rgb(240,80,80)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,95,60)';
    x.fillRect(-R * 0.5, R * 0.3, R * 1.0, R * 0.22);
    x.strokeStyle = 'rgb(100,200,90)';
    x.lineWidth = Math.max(1.4, R * 0.1);
    x.beginPath();
    x.moveTo(0, R * 0.3);
    x.lineTo(0, -R * 0.05);
    x.stroke();
    x.fillStyle = 'rgb(100,200,90)';
    x.beginPath();
    x.ellipse(-R * 0.13, -R * 0.1, R * 0.13, R * 0.07, -0.4, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.ellipse(R * 0.13, -R * 0.1, R * 0.13, R * 0.07, 0.4, 0, Math.PI * 2);
    x.fill();
  } else {
    // an egg cracking early next to a clock
    x.fillStyle = 'rgb(250,245,230)';
    x.beginPath();
    x.ellipse(-R * 0.18, R * 0.1, R * 0.28, R * 0.38, 0, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgb(120,90,60)';
    x.lineWidth = Math.max(1.2, R * 0.07);
    x.beginPath();
    x.moveTo(-R * 0.42, R * 0.05);
    x.lineTo(-R * 0.28, -R * 0.05);
    x.lineTo(-R * 0.15, R * 0.08);
    x.lineTo(R * 0.05, -R * 0.02);
    x.stroke();
    disc(x, R * 0.35, -R * 0.3, R * 0.22, 'rgb(240,240,250)');
    x.strokeStyle = 'rgb(240,90,80)';
    x.beginPath();
    x.moveTo(R * 0.35, -R * 0.3);
    x.lineTo(R * 0.35, -R * 0.46);
    x.moveTo(R * 0.35, -R * 0.3);
    x.lineTo(R * 0.46, -R * 0.24);
    x.stroke();
  }
}

const LABELS = ['Mature', 'Immature', 'Premature'];

export const matur: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,12,22)';
  x.fillRect(0, 0, W, H);

  const sun = smooth((tt - 0.8) / 1.4);
  if (sun > 0.01) {
    glow(x, W * 0.15, H * 0.6, H * 0.8, '255,190,100', 0.45 * sun);
    disc(x, W * 0.15, lerp(H * 1.1, H * 0.55, sun), H * 0.1, 'rgb(255,205,110)');
  }
  // the vine
  const fx = W * 0.6;
  const fy = H * 0.7;
  x.strokeStyle = 'rgb(70,140,60)';
  x.lineWidth = Math.max(3, 3 * S);
  x.beginPath();
  x.moveTo(W * 0.3, H * 0.44);
  x.quadraticCurveTo(W * 0.6, H * 0.38, W * 0.95, H * 0.5);
  x.moveTo(fx, H * 0.42);
  x.lineTo(fx, fy - H * 0.12);
  x.stroke();
  x.fillStyle = 'rgb(80,160,70)';
  for (const lx of [0.4, 0.75, 0.88]) {
    x.beginPath();
    x.ellipse(W * lx, H * 0.47, H * 0.08, H * 0.04, 0.4, 0, Math.PI * 2);
    x.fill();
  }
  // the fruit swells and blushes green -> gold -> red
  const ripe = smooth((tt - 1.4) / 2.0);
  const r = lerp(H * 0.08, H * 0.17, ripe);
  const col = ripe < 0.5
    ? 'rgb(' + Math.round(lerp(110, 240, ripe * 2)) + ',' + Math.round(lerp(190, 190, ripe * 2)) + ',' + Math.round(lerp(80, 60, ripe * 2)) + ')'
    : 'rgb(' + Math.round(lerp(240, 220, (ripe - 0.5) * 2)) + ',' + Math.round(lerp(190, 50, (ripe - 0.5) * 2)) + ',' + Math.round(lerp(60, 50, (ripe - 0.5) * 2)) + ')';
  disc(x, fx, fy - H * 0.12 + r, r, col);
  disc(x, fx - r * 0.35, fy - H * 0.12 + r * 0.6, r * 0.18, 'rgba(255,255,255,0.45)');
  x.fillStyle = 'rgb(70,140,60)';
  x.beginPath();
  x.ellipse(fx, fy - H * 0.12, r * 0.4, r * 0.15, 0, 0, Math.PI * 2);
  x.fill();
  // a bee buzzes by
  const bee = (tt - 1.8) / 2.2;
  if (bee > 0 && bee < 1) {
    const bxp = lerp(W * 1.02, W * 0.25, bee);
    const byp = H * 0.62 + Math.sin(bee * 14) * H * 0.08;
    disc(x, bxp, byp, H * 0.04, 'rgb(250,200,50)');
    x.fillStyle = 'rgba(230,240,255,0.8)';
    x.beginPath();
    x.ellipse(bxp, byp - H * 0.045, H * 0.03, H * 0.018 * (1 + Math.sin(tt * 40)), 0, 0, Math.PI * 2);
    x.fill();
  }
  // ready: separate sparkles shimmer around it
  for (let i = 0; i < 38; i++) {
    const st = 2.6 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const d = r * (1.3 + u * 1.2);
    disc(x, fx + Math.cos(a) * d, fy - H * 0.12 + r + Math.sin(a) * d * 0.7, dot(S), 'rgba(255,240,180,' + Math.sin(u * Math.PI).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
