/* Pot (power) — a ~7s story scene: a dark little village sits under a still windmill at night; a gust of wind arrives as separate streaming dots, the sails start spinning faster and faster, and the house windows light up one by one; then three pictograms (Potent, Potential, Potency) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,200,60)';
    x.beginPath();
    x.moveTo(R * 0.1, -R * 0.42);
    x.lineTo(-R * 0.22, R * 0.04);
    x.lineTo(0, R * 0.04);
    x.lineTo(-R * 0.1, R * 0.42);
    x.lineTo(R * 0.24, -R * 0.08);
    x.lineTo(R * 0.02, -R * 0.08);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.strokeRect(-R * 0.4, -R * 0.2, R * 0.72, R * 0.4);
    x.fillStyle = 'rgb(200,210,230)';
    x.fillRect(R * 0.32, -R * 0.08, R * 0.08, R * 0.16);
    x.fillStyle = 'rgb(120,220,120)';
    x.fillRect(-R * 0.34, -R * 0.14, R * 0.2, R * 0.28);
  } else {
    disc(x, 0, 0, R * 0.16, 'rgb(250,150,60)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(x, [Math.cos(a) * R * 0.24, Math.sin(a) * R * 0.24, Math.cos(a) * R * 0.42, Math.sin(a) * R * 0.42], 'rgb(250,200,90)', Math.max(1.4, R * 0.06));
    }
  }
}

const LABELS = ['Potent', 'Potential', 'Potency'];

export const pot: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,18,34)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,70,50)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  // wind arrives as streaming separate dots
  const wind = smooth((tt - 0.8) / 0.6);
  for (let i = 0; i < 30; i++) {
    if (wind <= 0) break;
    const ph = ((still ? 0.5 : tt * 0.9) + rnd(i, 1)) % 1;
    disc(x, W * ph, H * (0.42 + 0.3 * rnd(i, 2)) + Math.sin(ph * 8 + i) * H * 0.02, dot(S), 'rgba(190,220,255,' + (0.7 * wind * Math.sin(ph * Math.PI)).toFixed(3) + ')');
  }
  // windmill
  const mx = W * 0.3;
  const hub = H * 0.5;
  x.fillStyle = 'rgb(200,190,170)';
  x.beginPath();
  x.moveTo(mx - W * 0.03, H * 0.88);
  x.lineTo(mx - W * 0.015, hub);
  x.lineTo(mx + W * 0.015, hub);
  x.lineTo(mx + W * 0.03, H * 0.88);
  x.closePath();
  x.fill();
  const spin = smooth((tt - 1.0) / 2.0);
  const ang = still ? 0.5 : (tt > 1 ? (tt - 1) * (tt - 1) * 2.2 * Math.min(1, spin + 0.2) : 0);
  for (let i = 0; i < 4; i++) {
    const a = ang + (i * Math.PI) / 2;
    line(x, [mx, hub, mx + Math.cos(a) * H * 0.13, hub + Math.sin(a) * H * 0.13], 'rgb(240,235,220)', Math.max(3, H * 0.035));
  }
  disc(x, mx, hub, H * 0.02, 'rgb(120,90,60)');
  // houses light up one by one
  for (let i = 0; i < 4; i++) {
    const hx = W * (0.5 + i * 0.11);
    const hh = H * (0.14 + 0.03 * (i % 2));
    x.fillStyle = 'rgb(60,60,80)';
    x.fillRect(hx, H * 0.88 - hh, W * 0.08, hh);
    x.fillStyle = 'rgb(90,60,60)';
    x.beginPath();
    x.moveTo(hx - W * 0.01, H * 0.88 - hh);
    x.lineTo(hx + W * 0.04, H * 0.88 - hh - H * 0.08);
    x.lineTo(hx + W * 0.09, H * 0.88 - hh);
    x.closePath();
    x.fill();
    const lit = smooth((tt - 2.2 - i * 0.35) / 0.2);
    x.fillStyle = lit > 0 ? 'rgba(255,215,110,' + (0.3 + 0.7 * lit).toFixed(3) + ')' : 'rgb(30,30,45)';
    x.fillRect(hx + W * 0.025, H * 0.88 - hh * 0.7, W * 0.03, hh * 0.35);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
