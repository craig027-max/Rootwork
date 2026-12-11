/* Ex (out) — a ~7s story scene: a speckled egg sits in a nest in the dark; it wobbles, a crack zigzags across, and a fluffy chick pushes out and hops onto the rim while separate shell bits scatter; then three pictograms (Exit, Export, Exhale) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(160,110,70)';
    x.fillRect(-R * 0.55, -R * 0.55, R * 0.5, R * 1.1);
    disc(x, -R * 0.15, 0, R * 0.06, 'rgb(250,210,90)');
    x.strokeStyle = 'rgb(140,230,160)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.beginPath();
    x.moveTo(R * 0.05, 0);
    x.lineTo(R * 0.55, 0);
    x.moveTo(R * 0.35, -R * 0.2);
    x.lineTo(R * 0.55, 0);
    x.lineTo(R * 0.35, R * 0.2);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,170,230)';
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.1);
    x.lineTo(R * 0.6, R * 0.1);
    x.lineTo(R * 0.4, R * 0.45);
    x.lineTo(-R * 0.45, R * 0.45);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(240,150,80)';
    x.fillRect(-R * 0.35, -R * 0.2, R * 0.3, R * 0.3);
    x.fillStyle = 'rgb(140,220,140)';
    x.fillRect(R * 0.0, -R * 0.35, R * 0.3, R * 0.45);
  } else {
    disc(x, -R * 0.35, 0, R * 0.25, 'rgb(250,200,150)');
    for (let k = 0; k < 3; k++) disc(x, R * (0.05 + k * 0.2), -R * 0.05 + (k % 2) * R * 0.1, R * (0.1 + k * 0.04), 'rgba(200,225,255,0.85)');
  }
}

const LABELS = ['Exit', 'Export', 'Exhale'];

export const exPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,12,20)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const ex = W * 0.45;
  const ey = floor - H * 0.32;
  // nest
  x.fillStyle = 'rgb(130,90,50)';
  x.beginPath();
  x.ellipse(ex, floor - H * 0.14, W * 0.13, H * 0.12, 0, 0, Math.PI * 2);
  x.fill();
  const wob = tt > 0.6 && tt < 1.8 && !still ? Math.sin(tt * 28) * 0.12 : 0;
  const crack = smooth((tt - 1.3) / 0.4);
  const out = easeBack((tt - 1.9) / 0.6);
  const hop = smooth((tt - 2.7) / 0.6);
  // the chick (drawn behind the lower shell)
  if (out > 0.01) {
    const cx = lerp(ex, ex + W * 0.16, hop);
    const cy = lerp(ey + H * 0.05, floor - H * 0.32, hop) - Math.sin(hop * Math.PI) * H * 0.12 - Math.min(1.1, out) * H * 0.08 * (1 - hop);
    disc(x, cx, cy, H * 0.11, 'rgb(255,220,80)');
    disc(x, cx + H * 0.05, cy - H * 0.1, H * 0.07, 'rgb(255,220,80)');
    disc(x, cx + H * 0.07, cy - H * 0.11, H * 0.015, 'rgb(30,25,25)');
    x.fillStyle = 'rgb(250,140,50)';
    x.beginPath();
    x.moveTo(cx + H * 0.11, cy - H * 0.1);
    x.lineTo(cx + H * 0.16, cy - H * 0.08);
    x.lineTo(cx + H * 0.11, cy - H * 0.06);
    x.fill();
  }
  // the egg: whole, then split into a lower cup
  x.save();
  x.translate(ex, ey + H * 0.12);
  x.rotate(wob);
  x.fillStyle = 'rgb(245,240,225)';
  if (out < 0.01) {
    x.beginPath();
    x.ellipse(0, -H * 0.12, H * 0.14, H * 0.18, 0, 0, Math.PI * 2);
    x.fill();
    if (crack > 0.01) {
      x.strokeStyle = 'rgb(120,100,80)';
      x.lineWidth = Math.max(1.4, H * 0.015);
      x.beginPath();
      x.moveTo(-H * 0.14, -H * 0.12);
      for (let k = 1; k <= 6; k++) x.lineTo(-H * 0.14 + (k / 6) * H * 0.28 * crack, -H * 0.12 + (k % 2 ? -1 : 1) * H * 0.03);
      x.stroke();
    }
  } else {
    x.beginPath();
    x.ellipse(0, -H * 0.12, H * 0.14, H * 0.18, 0, 0, Math.PI);
    x.fill();
  }
  disc(x, -H * 0.05, -H * 0.05, H * 0.02, 'rgb(150,190,160)');
  disc(x, H * 0.06, -H * 0.08, H * 0.018, 'rgb(150,190,160)');
  x.restore();
  // shell bits scatter: separate dots
  for (let i = 0; i < 44; i++) {
    const st = 1.9 + rnd(i, 1) * 0.6;
    const u = (tt - st) / 1.1;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.1 + rnd(i, 2) * 0.8);
    const d = u * H * (0.15 + rnd(i, 3) * 0.25);
    disc(x, ex + Math.cos(a) * d * 1.8, ey + Math.sin(a) * d + u * u * H * 0.25, dot(S), 'rgba(245,240,225,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
