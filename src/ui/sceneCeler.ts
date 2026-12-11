/* Celer (swift) — a ~7s story scene: a faint spark glints far off in the dark sky, then a comet
   zooms across the strip faster and faster, trailing separate sparkling dots, whips past the moon
   and flashes out of sight; then three pictograms (Accelerate, Decelerate, Celerity) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // a speed dial, needle up high
    x.strokeStyle = 'rgb(240,240,250)';
    x.lineWidth = Math.max(1.6, R * 0.12);
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.5, Math.PI, 0);
    x.stroke();
    x.strokeStyle = 'rgb(240,90,80)';
    x.beginPath();
    x.moveTo(0, R * 0.2);
    x.lineTo(R * 0.38, -R * 0.12);
    x.stroke();
    disc(x, 0, R * 0.2, R * 0.08, 'rgb(240,240,250)');
  } else if (kind === 1) {
    // a parachute
    x.fillStyle = 'rgb(250,170,80)';
    x.beginPath();
    x.arc(0, -R * 0.1, R * 0.55, Math.PI, 0);
    x.fill();
    x.strokeStyle = 'rgb(240,240,250)';
    x.lineWidth = Math.max(1.2, R * 0.06);
    x.beginPath();
    x.moveTo(-R * 0.55, -R * 0.1);
    x.lineTo(0, R * 0.45);
    x.lineTo(R * 0.55, -R * 0.1);
    x.moveTo(0, -R * 0.1);
    x.lineTo(0, R * 0.45);
    x.stroke();
    disc(x, 0, R * 0.5, R * 0.1, 'rgb(120,190,250)');
  } else {
    // a wing
    x.fillStyle = 'rgb(240,240,250)';
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      x.ellipse(R * (0.1 - k * 0.12), -R * (0.1 - k * 0.18), R * (0.5 - k * 0.08), R * 0.12, -0.5, 0, Math.PI * 2);
      x.fill();
    }
  }
}

const LABELS = ['Accelerate', 'Decelerate', 'Celerity'];

export const celer: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(6,8,22)';
  x.fillRect(0, 0, W, H);

  for (let i = 0; i < 10; i++) disc(x, W * rnd(i, 7), H * (0.35 + rnd(i, 8) * 0.6), 1.1, 'rgba(255,255,255,' + (0.3 + 0.5 * twinkle(tt * 2 + i, 2)).toFixed(3) + ')');
  disc(x, W * 0.6, H * 0.62, H * 0.12, 'rgb(240,235,210)');
  disc(x, W * 0.57, H * 0.58, H * 0.025, 'rgb(210,205,180)');
  // a far-off glint, then the comet speeds up across the strip
  star(x, W * 0.05, H * 0.75, 5 * S, smooth((tt - 0.3) / 0.4) * (tt < 1.2 ? 1 : 0) * (0.5 + 0.5 * twinkle(tt * 6)));
  const k = Math.min(1, Math.max(0, (tt - 1.2) / 2.2));
  const go = k * k;
  const cx = lerp(W * 0.05, W * 1.15, go);
  const cy = lerp(H * 0.75, H * 0.42, go);
  if (tt > 1.2 && go < 1) {
    glow(x, cx, cy, H * 0.22, '170,220,255', 0.6);
    disc(x, cx, cy, H * 0.06, 'rgb(240,250,255)');
  }
  // trail of separate sparkling dots
  for (let i = 0; i < 34; i++) {
    const st = 1.2 + (i / 34) * 2.2;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const g = ((st - 1.2) / 2.2) ** 2;
    disc(x, lerp(W * 0.05, W * 1.15, g) - u * W * 0.03, lerp(H * 0.75, H * 0.42, g) + (rnd(i, 2) - 0.5) * H * 0.12, dot(S), 'rgba(190,230,255,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
