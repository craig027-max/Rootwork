/* Cede (go / yield) — a ~7s story scene: a big wave covers the beach with foam; the tide slowly pulls back, step by step, revealing wet sand, a shell and a little crab that pops up and scuttles sideways while foam bubbles linger as separate dots; then three pictograms (Proceed, Recede, Concede) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    line(x, [-R * 0.3, 0, R * 0.24, 0], 'rgb(140,220,160)', Math.max(2, R * 0.1));
    line(x, [R * 0.08, -R * 0.18, R * 0.28, 0, R * 0.08, R * 0.18], 'rgb(140,220,160)', Math.max(2, R * 0.1));
  } else if (kind === 1) {
    const pts: number[] = [];
    for (let i = 0; i <= 12; i++) pts.push(-R * 0.3 + i * R * 0.05, R * 0.14 + Math.sin(i * 1.1) * R * 0.06);
    line(x, pts, 'rgb(140,200,250)', Math.max(2, R * 0.07));
    line(x, [R * 0.26, -R * 0.14, -R * 0.2, -R * 0.14], 'rgb(250,200,90)', Math.max(2, R * 0.07));
    line(x, [-R * 0.06, -R * 0.28, -R * 0.22, -R * 0.14, -R * 0.06, 0], 'rgb(250,200,90)', Math.max(2, R * 0.07));
  } else {
    line(x, [-R * 0.2, R * 0.32, -R * 0.2, -R * 0.32], 'rgb(200,170,130)', Math.max(2, R * 0.07));
    x.fillStyle = 'rgb(245,245,250)';
    x.beginPath();
    x.moveTo(-R * 0.18, -R * 0.3);
    x.quadraticCurveTo(R * 0.06, -R * 0.38, R * 0.3, -R * 0.26);
    x.lineTo(R * 0.3, R * 0.02);
    x.quadraticCurveTo(R * 0.06, -R * 0.08, -R * 0.18, 0);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Proceed', 'Recede', 'Concede'];

export const cede: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(20, 60, smooth((tt - 1) / 2.4))) + ',' + Math.round(lerp(30, 90, smooth((tt - 1) / 2.4))) + ',' + Math.round(lerp(60, 130, smooth((tt - 1) / 2.4))) + ')';
  x.fillRect(0, 0, W, H);

  // sand
  x.fillStyle = 'rgb(220,190,130)';
  x.fillRect(0, H * 0.62, W, H * 0.38);
  // shell
  const shx = W * 0.32;
  const shy = H * 0.86;
  x.fillStyle = 'rgb(250,180,170)';
  x.beginPath();
  x.arc(shx, shy, H * 0.06, Math.PI, 0);
  x.closePath();
  x.fill();
  for (let i = -2; i <= 2; i++) line(x, [shx, shy, shx + i * H * 0.025, shy - H * 0.055], 'rgb(210,130,120)', Math.max(1, H * 0.01));
  // crab pops up and scuttles sideways
  const pop = smooth((tt - 2.8) / 0.4);
  const scut = smooth((tt - 3.2) / 1.0);
  const crx = W * lerp(0.58, 0.72, scut) + (scut > 0 && scut < 1 ? Math.sin(tt * 30) * W * 0.004 : 0);
  const cry = H * 0.9 - pop * H * 0.04;
  if (pop > 0) {
    ell(x, crx, cry, W * 0.04, H * 0.06 * pop, 'rgb(240,90,60)');
    for (const sx of [-1, 1]) {
      disc(x, crx + sx * W * 0.055, cry - H * 0.06 * pop, H * 0.035 * pop, 'rgb(240,90,60)');
      line(x, [crx + sx * W * 0.012, cry - H * 0.05 * pop, crx + sx * W * 0.014, cry - H * 0.1 * pop], 'rgb(240,90,60)', Math.max(1.5, H * 0.015));
      disc(x, crx + sx * W * 0.014, cry - H * 0.1 * pop, Math.max(1, H * 0.016), 'rgb(20,20,30)');
    }
  }
  // tide: water edge recedes from right to left of the shore (top of sand) in waves
  const rec = smooth((tt - 0.6) / 2.4);
  const edge = lerp(H * 1.0, H * 0.66, rec) + Math.sin(tt * 3) * H * 0.02 * (1 - rec);
  x.fillStyle = 'rgba(70,140,200,0.92)';
  x.beginPath();
  x.moveTo(0, H * 0.62);
  x.lineTo(W, H * 0.62);
  for (let i = 0; i <= 20; i++) x.lineTo(W - (i / 20) * W, edge + Math.sin(i * 1.3 + tt * 2) * H * 0.02);
  x.closePath();
  x.fill();
  // lingering foam bubbles as separate dots along the edge and on the sand
  if (tt < 4.6) {
    for (let i = 0; i < 20; i++) {
      const fx = W * rnd(i, 1);
      const left = rnd(i, 2) * (1 - rec);
      const fyy = lerp(edge, H * 0.98, rnd(i, 3) * rec) - left * H * 0.04;
      disc(x, fx, fyy, dot(S), 'rgba(245,250,255,' + (0.5 + 0.5 * Math.sin(tt * 3 + i)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
