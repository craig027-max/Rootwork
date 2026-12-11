/* Err (stray) — a ~7s story scene: a line of ducks waddles across in the dark; the last duckling
   wanders off in a zigzag, leaving a trail of separate little dots, gets turned round by a twinkling
   star and hurries back into line; then three pictograms (Error, Erratic, Erroneous) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    disc(x, 0, 0, R * 0.55, 'rgb(230,80,80)');
    x.strokeStyle = 'rgb(255,255,255)';
    x.lineWidth = Math.max(2, R * 0.16);
    x.beginPath();
    x.moveTo(-R * 0.25, -R * 0.25);
    x.lineTo(R * 0.25, R * 0.25);
    x.moveTo(R * 0.25, -R * 0.25);
    x.lineTo(-R * 0.25, R * 0.25);
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(250,200,80)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.3);
    x.lineTo(-R * 0.3, -R * 0.3);
    x.lineTo(0, R * 0.2);
    x.lineTo(R * 0.2, -R * 0.4);
    x.lineTo(R * 0.55, R * 0.1);
    x.stroke();
  } else {
    // an arrow heading the wrong way, into a wall
    x.fillStyle = 'rgb(160,150,170)';
    x.fillRect(R * 0.3, -R * 0.55, R * 0.22, R * 1.1);
    x.strokeStyle = 'rgb(120,200,250)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.moveTo(-R * 0.55, 0);
    x.lineTo(R * 0.2, 0);
    x.lineTo(R * 0.02, -R * 0.18);
    x.moveTo(R * 0.2, 0);
    x.lineTo(R * 0.02, R * 0.18);
    x.stroke();
  }
}

function duck(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string, ph: number, face: number): void {
  const b = Math.abs(Math.sin(ph)) * s * 0.06;
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(px, py - s * 0.3 - b, s * 0.4, s * 0.26, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, px + face * s * 0.3, py - s * 0.65 - b, s * 0.18, col);
  disc(x, px + face * s * 0.36, py - s * 0.7 - b, s * 0.04, 'rgb(20,20,20)');
  x.fillStyle = 'rgb(250,150,50)';
  x.beginPath();
  x.moveTo(px + face * s * 0.45, py - s * 0.66 - b);
  x.lineTo(px + face * s * 0.62, py - s * 0.62 - b);
  x.lineTo(px + face * s * 0.45, py - s * 0.57 - b);
  x.fill();
}

const LABELS = ['Error', 'Erratic', 'Erroneous'];

export const err: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,12,24)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.9;
  x.fillStyle = 'rgb(35,70,45)';
  x.fillRect(0, ground, W, H - ground);
  const march = tt * W * 0.025;
  const s = H * 0.3;
  for (let k = 0; k < 3; k++) {
    const px = W * (0.62 - k * 0.11) + march;
    duck(x, px, ground, k === 0 ? s : s * 0.7, k === 0 ? 'rgb(240,240,235)' : 'rgb(250,215,90)', tt * 8 + k, 1);
  }
  // the last duckling wanders off and comes back
  const out = smooth((tt - 1.0) / 1.6);
  const back = smooth((tt - 3.0) / 1.0);
  const homeX = W * 0.29 + march;
  const wander = (u: number): [number, number] => [homeX - u * W * 0.22, ground - Math.abs(Math.sin(u * 9)) * H * 0.08 - u * H * 0.12];
  const [wx, wy] = wander(out);
  const dx = lerp(wx, homeX, back);
  const dy = lerp(wy, ground, back);
  duck(x, dx, dy, s * 0.6, 'rgb(250,215,90)', tt * 10, out > 0.02 && back < 0.5 ? -1 : 1);
  // the zigzag trail: separate dots
  for (let i = 0; i < 24; i++) {
    const u = i / 24;
    if (u > out) break;
    const a = (1 - smooth((tt - 3.4) / 0.8)) * 0.7;
    if (a <= 0.01) break;
    const [tx, ty] = wander(u);
    disc(x, tx, ty + 2, dot(S), 'rgba(250,215,90,' + a.toFixed(3) + ')');
  }
  // a star twinkles to turn it round
  star(x, wander(1)[0] - W * 0.02, H * 0.45, 7 * S, twinkle((tt - 2.4) * 4, 4) * (tt > 2.4 && tt < 3.3 ? 1 : 0));
  for (let i = 0; i < 6; i++) disc(x, W * rnd(i, 7), H * (0.3 + rnd(i, 8) * 0.3), 1.2, 'rgba(255,255,255,' + (0.3 + 0.5 * twinkle(tt * 2 + i, 2)).toFixed(3) + ')');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
