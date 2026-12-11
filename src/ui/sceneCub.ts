/* Cub (lie) — a ~7s story scene: something round rests in a nest in the dark; a warm glow comes up
   on it, it wobbles, cracks, and a chick pops out as separate bits of shell scatter, then snuggles
   down to rest; then three pictograms (Incubate, Incubator, Cubicle) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function egg(x: CanvasRenderingContext2D, px: number, py: number, s: number, rot: number): void {
  x.save();
  x.translate(px, py);
  x.rotate(rot);
  x.fillStyle = 'rgb(250,245,230)';
  x.beginPath();
  x.ellipse(0, -s * 0.5, s * 0.36, s * 0.5, 0, 0, Math.PI * 2);
  x.fill();
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    egg(x, 0, R * 0.5, R * 0.9, 0);
    x.strokeStyle = 'rgb(250,170,80)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    x.arc(0, 0, R * 0.6, -2.4, -0.7);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,160,190)';
    x.fillRect(-R * 0.55, -R * 0.3, R * 1.1, R * 0.8);
    x.fillStyle = 'rgb(255,200,100)';
    x.fillRect(-R * 0.15, -R * 0.5, R * 0.3, R * 0.2);
    x.fillStyle = 'rgb(40,50,70)';
    x.fillRect(-R * 0.45, -R * 0.2, R * 0.9, R * 0.6);
    egg(x, 0, R * 0.38, R * 0.55, 0);
  } else {
    // a little office nook: low walls, desk and chair
    x.fillStyle = 'rgb(130,160,200)';
    x.fillRect(-R * 0.6, -R * 0.3, R * 0.12, R * 0.8);
    x.fillRect(R * 0.48, -R * 0.3, R * 0.12, R * 0.8);
    x.fillStyle = 'rgb(200,160,110)';
    x.fillRect(-R * 0.45, R * 0.05, R * 0.6, R * 0.1);
    x.fillStyle = 'rgb(200,220,250)';
    x.fillRect(-R * 0.3, -R * 0.2, R * 0.3, R * 0.22);
    disc(x, R * 0.28, R * 0.2, R * 0.12, 'rgb(240,100,90)');
  }
}

const LABELS = ['Incubate', 'Incubator', 'Cubicle'];

export const cub: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,10,22)';
  x.fillRect(0, 0, W, H);

  const nx = W * 0.74;
  const ny = H * 0.9;
  const warm = smooth((tt - 0.6) / 0.9);
  glow(x, nx, ny - H * 0.25, H * 0.6, '255,170,80', 0.45 * warm);
  const s = H * 0.5;
  const crack = smooth((tt - 2.5) / 0.3);
  const wob = tt > 1.6 && tt < 2.8 ? Math.sin(tt * 22) * 0.18 * smooth((tt - 1.6) / 0.4) : 0;
  if (crack < 1) egg(x, nx, ny - H * 0.06, s, wob);
  if (crack > 0.01 && crack < 1) {
    x.strokeStyle = 'rgb(120,90,60)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(nx - s * 0.3, ny - H * 0.06 - s * 0.55);
    x.lineTo(nx - s * 0.1, ny - H * 0.06 - s * 0.65);
    x.lineTo(nx + s * 0.05, ny - H * 0.06 - s * 0.5);
    x.lineTo(nx + s * 0.3, ny - H * 0.06 - s * 0.6);
    x.stroke();
  }
  // the chick pops out, then snuggles down
  const pop = easeBack((tt - 2.8) / 0.45);
  const rest = smooth((tt - 3.8) / 0.6);
  if (pop > 0.01) {
    const cy = ny - H * 0.12 - H * 0.15 * pop * (1 - rest * 0.5);
    const cs = H * 0.2 * Math.min(1, pop);
    // bottom half shell
    x.fillStyle = 'rgb(250,245,230)';
    x.beginPath();
    x.ellipse(nx, ny - H * 0.1, s * 0.36, s * 0.22, 0, 0, Math.PI);
    x.fill();
    disc(x, nx, cy, cs, 'rgb(255,215,70)');
    disc(x, nx + cs * 0.6, cy - cs * 0.9, cs * 0.6, 'rgb(255,215,70)');
    disc(x, nx + cs * 0.8, cy - cs * 1.0, cs * 0.1, 'rgb(20,20,20)');
    x.fillStyle = 'rgb(250,140,50)';
    x.beginPath();
    x.moveTo(nx + cs * 1.1, cy - cs * 0.95);
    x.lineTo(nx + cs * 1.4, cy - cs * 0.85);
    x.lineTo(nx + cs * 1.1, cy - cs * 0.72);
    x.fill();
  }
  // the nest
  x.fillStyle = 'rgb(150,105,60)';
  x.beginPath();
  x.ellipse(nx, ny - H * 0.04, H * 0.42, H * 0.12, 0, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = 'rgb(110,75,45)';
  x.lineWidth = 2;
  for (let k = 0; k < 5; k++) {
    x.beginPath();
    x.moveTo(nx - H * 0.38 + k * H * 0.17, ny - H * 0.1);
    x.lineTo(nx - H * 0.3 + k * H * 0.17, ny);
    x.stroke();
  }
  // bits of shell scatter: separate dots
  for (let i = 0; i < 26; i++) {
    const st = 2.75 + rnd(i, 1) * 0.3;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const dir = (rnd(i, 2) - 0.5) * 2;
    disc(x, nx + dir * u * W * 0.2, ny - H * 0.3 - Math.sin(u * Math.PI) * H * (0.1 + rnd(i, 3) * 0.2) + u * H * 0.25, dot(S), 'rgba(250,245,230,' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
