/* Pyr (fire) — a ~7s story scene: a round brick oven sits in a dark pottery shed with a plain grey clay pot peeking through its little window; flames wake in the firebox below and roar brighter, the window glows orange and shimmering ember dots float up; the little door swings open and out gleams the pot, now glossy sky blue with a shine; then three pictograms (Pyromaniac, Pyre, Pyrotechnics) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,120,60)';
    x.beginPath();
    x.moveTo(0, R * 0.3 * 1);
    x.quadraticCurveTo(-R * 0.28 * 1, R * 0.08 * 1, 0, -R * 0.3 * 1);
    x.quadraticCurveTo(R * 0.28 * 1, R * 0.08 * 1, 0, R * 0.3 * 1);
    x.fill();
    disc(x, 0, R * 0.14 * 1, R * 0.08 * 1, 'rgb(255,220,120)');
    disc(x, -R * 0.26, -R * 0.2, R * 0.05, 'rgb(250,110,140)');
    disc(x, R * 0.26, -R * 0.2, R * 0.05, 'rgb(250,110,140)');
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) line(x, [-R * 0.3, R * 0.26 - i * R * 0.09, R * 0.3, R * 0.26 - i * R * 0.09], 'rgb(150,100,60)', Math.max(2, R * 0.08));
    x.fillStyle = 'rgb(250,140,60)';
    x.beginPath();
    x.moveTo(-R * 0.16, R * 0.06);
    x.quadraticCurveTo(0, -R * 0.5, R * 0.16, R * 0.06);
    x.fill();
  } else {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(x, [Math.cos(a) * R * 0.08, Math.sin(a) * R * 0.08, Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3], i % 2 === 0 ? 'rgb(255,200,90)' : 'rgb(240,110,160)', Math.max(2, R * 0.06));
    }
  }
}

const LABELS = ['Pyromaniac', 'Pyre', 'Pyrotechnics'];

export const pyr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(24, 46, smooth((tt - 0.8) / 2))) + ',' + Math.round(lerp(20, 28, smooth((tt - 0.8) / 2))) + ',' + Math.round(lerp(26, 26, smooth((tt - 0.8) / 2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,55,50)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const fire = smooth((tt - 0.5) / 1.8);
  const open = smooth((tt - 2.8) / 0.5);
  const cx = W * 0.5;
  // dome oven
  x.fillStyle = 'rgb(160,80,60)';
  x.beginPath();
  x.arc(cx, H * 0.88, H * 0.42, Math.PI, 0);
  x.closePath();
  x.fill();
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) line(x, [cx - H * 0.3 + i * H * 0.2 + (r % 2) * H * 0.1, H * (0.58 + r * 0.1), cx - H * 0.22 + i * H * 0.2 + (r % 2) * H * 0.1, H * (0.58 + r * 0.1)], 'rgba(120,55,40,0.8)', Math.max(1, H * 0.01));
  // firebox flames
  x.fillStyle = 'rgb(40,25,25)';
  x.fillRect(cx - H * 0.14, H * 0.8, H * 0.28, H * 0.08);
  for (let i = 0; i < 4; i++) {
    const fh = H * (0.02 + 0.05 * fire) * (0.7 + 0.3 * Math.sin(tt * 12 + i * 1.7));
    const fx = cx - H * 0.1 + i * H * 0.067;
    x.fillStyle = i % 2 === 0 ? 'rgb(250,130,50)' : 'rgb(255,200,90)';
    x.beginPath();
    x.moveTo(fx - H * 0.03, H * 0.88);
    x.quadraticCurveTo(fx, H * 0.88 - fh * 2, fx + H * 0.03, H * 0.88);
    x.fill();
  }
  // window with the pot
  const wx = cx;
  const wy = H * 0.66;
  const wr = H * 0.11;
  if (fire > 0) disc(x, wx, wy, wr * (1.15 + 0.1 * fire), 'rgba(255,170,70,' + (0.8 * fire).toFixed(3) + ')');
  disc(x, wx, wy, wr, 'rgb(' + Math.round(lerp(40, 250, fire * (1 - open))) + ',' + Math.round(lerp(30, 140, fire * (1 - open))) + ',' + Math.round(lerp(30, 60, fire * (1 - open))) + ')');
  const pc = open > 0.5 ? 'rgb(90,170,240)' : 'rgb(150,145,140)';
  ell(x, wx, wy + wr * 0.2, wr * 0.45, wr * 0.5, pc);
  x.fillStyle = pc;
  x.fillRect(wx - wr * 0.22, wy - wr * 0.55, wr * 0.44, wr * 0.4);
  if (open > 0.5) disc(x, wx - wr * 0.18, wy + wr * 0.05, wr * 0.1, 'rgba(255,255,255,0.85)');
  // the little door swings open (shrinks sideways)
  if (open < 1) {
    ell(x, wx - wr * open, wy, wr * (1 - open) + 0.5, wr, 'rgb(90,70,65)');
    disc(x, wx - wr * open + wr * 0.6 * (1 - open), wy, Math.max(1, H * 0.012), 'rgb(200,190,170)');
  }
  // ember dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.45 + rnd(i, 1)) % 1;
    disc(x, cx + (rnd(i, 2) - 0.5) * H * 0.8 + Math.sin(k * 7 + i) * W * 0.02, H * 0.5 - k * H * 0.12, dot(S), 'rgba(255,' + Math.round(150 + 80 * rnd(i, 3)) + ',70,' + ((1 - k) * (0.2 + 0.8 * fire)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
