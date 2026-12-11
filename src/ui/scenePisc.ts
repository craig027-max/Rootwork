/* Pisc (fish) — a ~7s story scene: separate bubbles rise through dark water, then a little school
   of finned swimmers glides in, turns together and darts off, leaving a trail of bubbles; then
   three pictograms (Pisces, piscine, piscivore) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function swimmer(x: CanvasRenderingContext2D, px: number, py: number, s: number, dir: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(px, py, s * 0.4, s * 0.2, 0, 0, TAU);
  x.fill();
  x.beginPath();
  x.moveTo(px - dir * s * 0.35, py);
  x.lineTo(px - dir * s * 0.62, py - s * 0.2);
  x.lineTo(px - dir * s * 0.62, py + s * 0.2);
  x.fill();
  disc(x, px + dir * s * 0.22, py - s * 0.05, s * 0.05, 'rgb(20,20,30)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    swimmer(x, -R * 0.05, -R * 0.28, R * 0.75, 1, 'rgb(120,200,250)');
    swimmer(x, R * 0.05, R * 0.28, R * 0.75, -1, 'rgb(250,170,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(90,180,240)';
    x.fillRect(-R * 0.6, R * 0.0, R * 1.2, R * 0.45);
    x.strokeStyle = 'rgb(220,220,235)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.moveTo(R * 0.15, R * 0.3);
    x.lineTo(R * 0.15, -R * 0.45);
    x.quadraticCurveTo(R * 0.15, -R * 0.6, R * 0.0, -R * 0.55);
    x.moveTo(R * 0.4, R * 0.3);
    x.lineTo(R * 0.4, -R * 0.45);
    x.quadraticCurveTo(R * 0.4, -R * 0.6, R * 0.25, -R * 0.55);
    x.moveTo(R * 0.15, -R * 0.15);
    x.lineTo(R * 0.4, -R * 0.15);
    x.stroke();
  } else {
    swimmer(x, -R * 0.1, 0, R * 1.1, 1, 'rgb(120,140,170)');
    x.fillStyle = 'rgb(20,30,50)';
    x.beginPath();
    x.moveTo(R * 0.45, 0);
    x.lineTo(R * 0.25, -R * 0.1);
    x.lineTo(R * 0.25, R * 0.1);
    x.fill();
    swimmer(x, R * 0.6, -R * 0.05, R * 0.3, -1, 'rgb(250,170,90)');
  }
}

const LABELS = ['Pisces', 'Piscine', 'Piscivore'];
const SCHOOL: [number, number, string][] = [[0, 0, '250,170,90'], [-0.12, -0.12, '120,200,250'], [-0.12, 0.12, '250,220,110'], [-0.24, 0, '200,150,250'], [-0.24, -0.22, '120,220,170']];

export const pisc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(6,16,30)';
  x.fillRect(0, 0, W, H);
  glow(x, W * 0.5, 0, H * 0.8, '80,150,220', 0.25);
  x.fillStyle = 'rgb(30,50,60)';
  x.fillRect(0, H * 0.93, W, H * 0.07);
  // the school glides in, turns together, darts back out the way it came
  const inK = smooth((tt - 1.0) / 1.2);
  const turn = tt > 2.6;
  const outK = smooth((tt - 2.7) / 0.6);
  const lx = turn ? lerp(W * 0.55, W * 0.4, outK) : lerp(-W * 0.2, W * 0.55, inK);
  const ly = H * 0.62 + Math.sin(tt * 2) * H * 0.04;
  const dir = turn ? -1 : 1;
  const s = H * 0.3;
  if (tt > 1.0) {
    for (const [dx, dy, c] of SCHOOL) swimmer(x, lx + dir * dx * W, ly + dy * H * 1.6, s, dir, 'rgb(' + c + ')');
  }
  // bubbles: separate dots wobbling up
  for (let i = 0; i < 18; i++) {
    const sp = 0.25 + rnd(i, 1) * 0.2;
    const u = ((tt * sp + rnd(i, 2)) % 1);
    const px = rnd(i, 3) * W + Math.sin(u * 8 + i) * 4;
    disc(x, px, lerp(H * 0.95, H * 0.3, u), dot(S), 'rgba(180,230,255,' + (0.8 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
