/* Sanct (holy / safe refuge) — a ~7s story scene: rain falls as separate dots on a dark night and a little bird shivers on a bare branch; it spots a warm glowing hollow in an old tree, hops inside, and sits snug and dry while the glow brightens; then three pictograms (Sanctuary, Sanctify, Sacrosanct) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(140,200,250)';
    x.beginPath();
    x.moveTo(-R * 0.34, -R * 0.02);
    x.lineTo(0, -R * 0.32);
    x.lineTo(R * 0.34, -R * 0.02);
    x.closePath();
    x.fill();
    x.fillRect(-R * 0.24, -R * 0.02, R * 0.48, R * 0.3);
    disc(x, 0, R * 0.12, R * 0.09, 'rgb(250,240,200)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,210,90)';
    x.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - Math.PI / 2;
      const r = i % 2 === 0 ? R * 0.34 : R * 0.12;
      if (i === 0) x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(140,220,160)';
    x.beginPath();
    x.moveTo(-R * 0.28, -R * 0.26);
    x.lineTo(R * 0.28, -R * 0.26);
    x.lineTo(R * 0.28, 0);
    x.quadraticCurveTo(R * 0.24, R * 0.24, 0, R * 0.32);
    x.quadraticCurveTo(-R * 0.24, R * 0.24, -R * 0.28, 0);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Sanctuary', 'Sanctify', 'Sacrosanct'];

export const sanct: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,38)';
  x.fillRect(0, 0, W, H);

  // old tree with a hollow
  const tx = W * 0.66;
  x.fillStyle = 'rgb(80,60,45)';
  x.fillRect(tx - W * 0.07, H * 0.4, W * 0.14, H * 0.6);
  line(x, [tx - W * 0.05, H * 0.45, tx - W * 0.22, H * 0.48], 'rgb(80,60,45)', Math.max(3, H * 0.035));
  const glow = 0.4 + 0.6 * smooth((tt - 3.2) / 1.0) + 0.1 * Math.sin(tt * 4);
  ell(x, tx, H * 0.65, W * 0.09 * glow, H * 0.2 * glow, 'rgba(255,200,90,0.25)');
  ell(x, tx, H * 0.65, W * 0.04, H * 0.1, 'rgb(' + Math.round(lerp(60, 250, glow)) + ',' + Math.round(lerp(40, 190, glow)) + ',' + Math.round(lerp(30, 90, glow)) + ')');
  // bird hops from branch tip into the hollow
  const hop = smooth((tt - 2.2) / 1.0);
  const bx = lerp(tx - W * 0.2, tx, hop);
  const by = lerp(H * 0.44, H * 0.68, hop) - Math.sin(Math.PI * hop) * H * 0.12;
  const shiver = tt < 2.2 ? Math.sin(tt * 40) * W * 0.003 : 0;
  ell(x, bx + shiver, by, W * 0.028, H * 0.06, 'rgb(120,170,240)');
  disc(x, bx + shiver + W * 0.018, by - H * 0.05, H * 0.035, 'rgb(120,170,240)');
  x.fillStyle = 'rgb(250,170,60)';
  x.beginPath();
  x.moveTo(bx + shiver + W * 0.03, by - H * 0.055);
  x.lineTo(bx + shiver + W * 0.045, by - H * 0.045);
  x.lineTo(bx + shiver + W * 0.03, by - H * 0.035);
  x.closePath();
  x.fill();
  // rain as separate scattered dots
  const rainA = 1 - 0.6 * smooth((tt - 3.6) / 1.2);
  for (let i = 0; i < 22; i++) {
    const k = (tt * 0.9 + rnd(i, 1)) % 1;
    disc(x, W * (0.04 + 0.9 * rnd(i, 2)), H * 0.38 + k * H * 0.62, dot(S), 'rgba(150,190,240,' + (rainA * (0.4 + 0.6 * rnd(i, 3))).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
