/* Noc (harm) — a ~7s story scene: in a twilight meadow a hungry bunny hops toward a bright red toadstool with white spots and leans in to nibble it; a slow old tortoise plods over just in time, nudges the toadstool away with its head and the bunny hops off to a safe clover patch while separate pollen dots drift; then three pictograms (Noxious, Innocent, Innocuous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    for (let i = 0; i < 3; i++) line(x, [-R * 0.16 + i * R * 0.16, R * 0.28, -R * 0.22 + i * R * 0.16, R * 0.06, -R * 0.12 + i * R * 0.16, -R * 0.12, -R * 0.18 + i * R * 0.16, -R * 0.3], 'rgb(150,200,80)', Math.max(2, R * 0.07));
  } else if (kind === 1) {
    disc(x, 0, R * 0.06, R * 0.2, 'rgb(250,220,190)');
    x.strokeStyle = 'rgb(255,230,120)';
    x.lineWidth = Math.max(2, R * 0.06);
    x.beginPath();
    x.ellipse(0, -R * 0.24, R * 0.16, R * 0.05, 0, 0, TAU);
    x.stroke();
  } else {
    disc(x, 0, 0, R * 0.26, 'rgb(120,200,140)');
    line(x, [-R * 0.12, 0, -R * 0.02, R * 0.1, R * 0.14, -R * 0.1], 'rgb(250,250,250)', Math.max(2, R * 0.07));
  }
}

const LABELS = ['Noxious', 'Innocent', 'Innocuous'];

export const noc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(36, 44, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(30, 50, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(56, 66, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,100,60)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const g = H * 0.84;
  const push = smooth((tt - 2.0) / 0.6);
  // toadstool, nudged away and tipping over
  const tx = W * 0.55 + push * W * 0.12;
  x.save();
  x.translate(tx, g);
  x.rotate(push * 1.3);
  x.fillStyle = 'rgb(245,235,220)';
  x.fillRect(-H * 0.025, -H * 0.12, H * 0.05, H * 0.12);
  x.fillStyle = 'rgb(230,50,50)';
  x.beginPath();
  x.arc(0, -H * 0.12, H * 0.1, Math.PI, 0);
  x.closePath();
  x.fill();
  for (let i = 0; i < 3; i++) disc(x, -H * 0.05 + i * H * 0.05, -H * 0.16 - (i % 2) * H * 0.03, H * 0.014, 'rgb(250,250,250)');
  x.restore();
  // bunny: hops in, leans, then hops off left to clover
  const inK = smooth(tt / 1.2);
  const away = smooth((tt - 2.4) / 1.2);
  const bxp = lerp(W * 0.2, W * 0.46, inK) - away * W * 0.28;
  const hop = (tt < 1.2 || (tt > 2.4 && tt < 3.6)) ? Math.abs(Math.sin(tt * 8)) * H * 0.08 : 0;
  const lean = tt > 1.2 && tt < 2.2 ? 0.3 : 0;
  x.save();
  x.translate(bxp, g - H * 0.07 - hop);
  x.rotate(lean);
  const bc = 'rgb(225,215,205)';
  ell(x, 0, 0, H * 0.08, H * 0.065, bc);
  disc(x, H * 0.07, -H * 0.06, H * 0.045, bc);
  ell(x, H * 0.06, -H * 0.15, H * 0.014, H * 0.05, bc);
  ell(x, H * 0.085, -H * 0.15, H * 0.014, H * 0.05, bc);
  disc(x, H * 0.09, -H * 0.065, Math.max(1, H * 0.01), 'rgb(30,20,20)');
  disc(x, -H * 0.08, -H * 0.01, H * 0.025, 'rgb(250,250,250)');
  x.restore();
  // tortoise plods in from the right
  const tk = smooth((tt - 0.6) / 1.6);
  const tox = lerp(W * 0.95, W * 0.62, tk) + push * W * 0.02;
  x.fillStyle = 'rgb(110,150,80)';
  x.beginPath();
  x.arc(tox + H * 0.08, g - H * 0.02, H * 0.1, Math.PI, 0);
  x.closePath();
  x.fill();
  disc(x, tox - H * 0.03, g - H * 0.04, H * 0.035, 'rgb(150,170,110)');
  disc(x, tox - H * 0.045, g - H * 0.05, Math.max(1, H * 0.009), 'rgb(20,20,20)');
  // clover patch on the left
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) disc(x, W * (0.1 + i * 0.04) + Math.cos(j * 2.1) * H * 0.02, g - H * 0.03 + Math.sin(j * 2.1) * H * 0.02, H * 0.018, 'rgb(110,190,110)');
  // pollen dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.2 + rnd(i, 1)) % 1;
    disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02, H * (0.8 - 0.4 * k), dot(S), 'rgba(250,240,170,' + (0.8 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
