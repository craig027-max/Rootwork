/* Fel (cat) — a ~7s story scene: two glowing eyes blink in the dark, a ball of yarn rolls out
   trailing separate fluff, and a cat crouches, wiggles and pounces on it; then three pictograms
   (feline, felid, Felis) snap together. No words unless opts.reveal; reduced motion is one calm
   frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function catHead(x: CanvasRenderingContext2D, px: number, py: number, r: number, c: string): void {
  for (const sx of [-1, 1]) {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(px + sx * r * 0.85, py - r * 0.2);
    x.lineTo(px + sx * r * 0.75, py - r * 1.15);
    x.lineTo(px + sx * r * 0.15, py - r * 0.75);
    x.fill();
  }
  disc(x, px, py, r, c);
  disc(x, px - r * 0.38, py - r * 0.1, r * 0.17, 'rgb(150,230,120)');
  disc(x, px + r * 0.38, py - r * 0.1, r * 0.17, 'rgb(150,230,120)');
  disc(x, px - r * 0.38, py - r * 0.1, r * 0.07, 'rgb(20,20,30)');
  disc(x, px + r * 0.38, py - r * 0.1, r * 0.07, 'rgb(20,20,30)');
  disc(x, px, py + r * 0.25, r * 0.1, 'rgb(240,130,150)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) catHead(x, 0, R * 0.12, R * 0.5, 'rgb(240,160,80)');
  else if (kind === 1) {
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      disc(x, Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45, R * 0.2, 'rgb(180,110,50)');
    }
    disc(x, 0, 0, R * 0.42, 'rgb(240,190,90)');
    disc(x, -R * 0.15, -R * 0.08, R * 0.06, 'rgb(20,20,30)');
    disc(x, R * 0.15, -R * 0.08, R * 0.06, 'rgb(20,20,30)');
    disc(x, 0, R * 0.12, R * 0.08, 'rgb(120,70,40)');
  } else {
    disc(x, 0, R * 0.2, R * 0.3, 'rgb(240,160,80)');
    for (let k = 0; k < 4; k++) disc(x, -R * 0.36 + k * R * 0.24, -R * 0.25 - (k === 1 || k === 2 ? R * 0.1 : 0), R * 0.12, 'rgb(240,160,80)');
  }
}

const LABELS = ['Feline', 'Felid', 'Felis'];

export const fel: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,12,20)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.94;
  // eyes blink in the dark first
  if (tt < 1.2) {
    const open = Math.abs(Math.sin(tt * 4)) > 0.2 ? 1 : 0.15;
    for (const sx of [-1, 1]) {
      glow(x, W * 0.3 + sx * H * 0.07, H * 0.55, H * 0.08, '150,230,120', 0.6);
      x.fillStyle = 'rgb(170,240,140)';
      x.beginPath();
      x.ellipse(W * 0.3 + sx * H * 0.07, H * 0.55, H * 0.035, H * 0.035 * open, 0, 0, TAU);
      x.fill();
    }
  }
  // yarn rolls in from the right
  const yp = smooth((tt - 0.8) / 1.2);
  const yx = lerp(W * 1.1, W * 0.66, yp);
  const yr = H * 0.11;
  // the cat crouches, wiggles, then pounces at 2.6
  const pounce = smooth((tt - 2.6) / 0.5);
  const ck = smooth((tt - 1.0) / 0.6);
  if (ck > 0.01) {
    const cx = lerp(W * 0.22, W * 0.54, pounce);
    const cy = gy - Math.sin(pounce * Math.PI) * H * 0.25;
    const wig = tt > 1.8 && tt < 2.6 ? Math.sin(tt * 30) * 2 : 0;
    const s = H * 0.55;
    x.fillStyle = 'rgb(240,160,80)';
    x.beginPath();
    x.ellipse(cx + wig, cy - s * 0.2, s * 0.38, s * 0.16, 0, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgb(240,160,80)';
    x.lineWidth = Math.max(3, s * 0.07);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(cx - s * 0.35, cy - s * 0.22);
    x.quadraticCurveTo(cx - s * 0.6, cy - s * 0.3, cx - s * 0.55, cy - s * 0.55);
    x.stroke();
    x.lineCap = 'butt';
    x.fillStyle = 'rgb(240,160,80)';
    x.fillRect(cx - s * 0.28, cy - s * 0.1, s * 0.08, s * 0.1);
    x.fillRect(cx + s * 0.2, cy - s * 0.1, s * 0.08, s * 0.1);
    catHead(x, cx + s * 0.38, cy - s * 0.35, s * 0.17, 'rgb(240,160,80)');
  }
  const ry = gy - yr;
  disc(x, yx, ry, yr, 'rgb(240,100,140)');
  x.strokeStyle = 'rgb(200,60,110)';
  x.lineWidth = 2;
  x.beginPath();
  x.arc(yx, ry, yr * 0.6, tt * 3, tt * 3 + 2);
  x.stroke();
  // fluff: separate specks shed by the yarn, then a puff when caught
  for (let i = 0; i < 16; i++) {
    const st = 0.9 + i * 0.14;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const ox = lerp(W * 1.1, W * 0.66, smooth((st - 0.8) / 1.2)) + rnd(i, 1) * 10;
    disc(x, ox + u * 10, ry - yr - u * H * 0.2 + rnd(i, 2) * 6, dot(S), 'rgba(250,170,200,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
