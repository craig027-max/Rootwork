/* Over (too much) — a ~7s story scene: an empty cup sits under a big jug; juice pours in, the cup fills, keeps going, and overflows down the sides into a spreading puddle with separate splash specks; then three pictograms (Overdo, Overflow, Overload) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(230,235,250)';
    x.beginPath();
    x.ellipse(0, R * 0.4, R * 0.55, R * 0.12, 0, 0, Math.PI * 2);
    x.fill();
    for (let k = 0; k < 4; k++) disc(x, (k % 2 ? 0.12 : -0.12) * R, R * 0.25 - k * R * 0.2, R * 0.18, k % 2 ? 'rgb(250,180,90)' : 'rgb(240,120,120)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(220,225,240)';
    x.fillRect(-R * 0.3, -R * 0.2, R * 0.6, R * 0.6);
    x.fillStyle = 'rgb(250,160,60)';
    x.fillRect(-R * 0.3, -R * 0.2, R * 0.6, R * 0.15);
    x.fillRect(-R * 0.4, -R * 0.15, R * 0.12, R * 0.5);
    x.fillRect(R * 0.28, -R * 0.15, R * 0.12, R * 0.45);
  } else {
    x.fillStyle = 'rgb(160,110,70)';
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.35 + (k % 2) * R * 0.1, R * 0.15 - k * R * 0.2, R * 0.55, R * 0.18);
    disc(x, -R * 0.3, R * 0.45, R * 0.1, 'rgb(200,200,210)');
    disc(x, R * 0.3, R * 0.45, R * 0.1, 'rgb(200,200,210)');
  }
}

const LABELS = ['Overdo', 'Overflow', 'Overload'];

export const overPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,14,20)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(0, floor - H * 0.05, W, H * 0.05);
  const cx = W * 0.5;
  const cb = floor - H * 0.05;
  const cw = W * 0.1;
  const ch = H * 0.26;
  const fill = Math.min(1, smooth((tt - 0.9) / 1.4));
  const spill = smooth((tt - 2.2) / 1.2);
  // puddle spreading on the table
  if (spill > 0.01) {
    x.fillStyle = 'rgb(250,160,60)';
    x.beginPath();
    x.ellipse(cx, cb - H * 0.005, cw * (0.6 + 1.6 * spill), H * 0.03, 0, 0, Math.PI * 2);
    x.fill();
  }
  // juice inside the cup
  x.fillStyle = 'rgb(250,160,60)';
  x.fillRect(cx - cw / 2, cb - ch * fill, cw, ch * fill);
  // drips down the sides
  if (spill > 0.01) {
    x.fillRect(cx - cw / 2 - W * 0.012, cb - ch, W * 0.012, ch * Math.min(1, spill * 1.5));
    x.fillRect(cx + cw / 2, cb - ch, W * 0.012, ch * Math.min(1, spill * 1.3));
  }
  // the cup outline
  x.strokeStyle = 'rgb(220,225,240)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(cx - cw / 2, cb - ch);
  x.lineTo(cx - cw / 2, cb);
  x.lineTo(cx + cw / 2, cb);
  x.lineTo(cx + cw / 2, cb - ch);
  x.stroke();
  // the jug tilts in from the right and pours
  const tilt = smooth((tt - 0.5) / 0.4) * (1 - smooth((tt - 3.5) / 0.5));
  const jx = W * 0.66;
  const jy = cb - ch - H * 0.14;
  x.save();
  x.translate(jx, jy);
  x.rotate(-tilt * 0.9);
  x.fillStyle = 'rgb(170,200,240)';
  x.fillRect(-W * 0.02, -H * 0.12, W * 0.1, H * 0.2);
  x.beginPath();
  x.moveTo(-W * 0.02, -H * 0.12);
  x.lineTo(-W * 0.05, -H * 0.14);
  x.lineTo(-W * 0.02, -H * 0.06);
  x.fill();
  x.restore();
  if (tilt > 0.8) {
    x.fillStyle = 'rgb(250,160,60)';
    x.fillRect(cx + W * 0.02, jy - H * 0.04, W * 0.012, cb - (jy - H * 0.04) - ch * fill);
  }
  // splash specks: separate dots
  for (let i = 0; i < 46; i++) {
    const st = 2.2 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const side = i % 2 ? 1 : -1;
    const a = -Math.PI / 2 + side * (0.4 + rnd(i, 2) * 0.9);
    const d = u * H * (0.12 + rnd(i, 3) * 0.2);
    disc(x, cx + side * cw * (0.6 + spill) + Math.cos(a) * d * 1.4, cb + Math.sin(a) * d + u * u * H * 0.15, dot(S), 'rgba(255,190,90,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
