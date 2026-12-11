/* Spect (see / look) — a ~7s story scene: a kid in a seat faces a closed red curtain; the curtains slide apart and a burst of fireworks pops on the little stage as separate dots while the kid leans forward with wide eyes; then three pictograms (Spectator, Inspect, Spectacle) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.22, -R * 0.12, R * 0.16, 'rgb(250,200,150)');
    disc(x, R * 0.22, -R * 0.12, R * 0.16, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(200,70,80)';
    x.fillRect(-R * 0.52, R * 0.08, R * 1.04, R * 0.34);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.arc(-R * 0.1, -R * 0.1, R * 0.28, 0, Math.PI * 2);
    x.stroke();
    x.lineWidth = Math.max(2.5, R * 0.18);
    x.beginPath();
    x.moveTo(R * 0.12, R * 0.12);
    x.lineTo(R * 0.42, R * 0.42);
    x.stroke();
  } else {
    x.strokeStyle = 'rgb(240,200,90)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.beginPath();
    x.arc(-R * 0.26, 0, R * 0.2, 0, Math.PI * 2);
    x.moveTo(R * 0.46, 0);
    x.arc(R * 0.26, 0, R * 0.2, 0, Math.PI * 2);
    x.moveTo(-R * 0.06, -R * 0.02);
    x.lineTo(R * 0.06, -R * 0.02);
    x.stroke();
  }
}

const LABELS = ['Spectator', 'Inspect', 'Spectacle'];

export const spect: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,14,24)';
  x.fillRect(0, 0, W, H);

  // the little stage, low and to the right of centre
  const sl = W * 0.38;
  const sr = W * 0.9;
  const st0 = H * 0.42;
  const sb = H * 0.88;
  x.fillStyle = 'rgb(30,26,50)';
  x.fillRect(sl, st0, sr - sl, sb - st0);
  x.fillStyle = 'rgb(120,80,50)';
  x.fillRect(sl - W * 0.02, sb, sr - sl + W * 0.04, H * 0.06);
  // fireworks: separate dots bursting outward on the stage once the curtain is open
  for (let b = 0; b < 3; b++) {
    const bt = 2.0 + b * 0.7;
    const u = (tt - bt) / 1.2;
    if (u < 0 || u > 1) continue;
    const bx = lerp(sl, sr, 0.25 + b * 0.25);
    const by = H * (0.58 + (b % 2) * 0.08);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + rnd(b, i);
      const rr = H * 0.14 * smooth(u) * (0.7 + rnd(i, b + 3) * 0.3);
      const col = b === 0 ? '250,120,120' : b === 1 ? '250,220,110' : '130,200,250';
      disc(x, bx + Math.cos(a) * rr, by + Math.sin(a) * rr + u * H * 0.04, dot(S), 'rgba(' + col + ',' + (1 - u * 0.7).toFixed(3) + ')');
    }
  }
  // the curtains slide apart
  const openC = smooth((tt - 1.0) / 0.9);
  const half = (sr - sl) / 2;
  x.fillStyle = 'rgb(190,40,60)';
  x.fillRect(sl, st0, half * (1 - openC * 0.85), sb - st0);
  x.fillRect(sr - half * (1 - openC * 0.85), st0, half * (1 - openC * 0.85), sb - st0);
  // the kid in a seat, leaning in
  const lean = smooth((tt - 2.0) / 0.4) * H * 0.02;
  x.fillStyle = 'rgb(160,50,70)';
  x.fillRect(W * 0.06, H * 0.62, W * 0.16, H * 0.33);
  kid(x, W * 0.14 + lean, H * 0.9, H * 0.46, 'rgb(120,200,150)', smooth((tt - 2.2) / 0.4));

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
