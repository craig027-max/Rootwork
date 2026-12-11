/* Fum (smoke) — a ~7s story scene: a dark little steam engine sits on a track, its firebox
   glows, then it chugs across and separate grey puffs billow out of its stack, swell and drift
   away; then three pictograms (fume, perfume, fumigate) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.strokeStyle = 'rgb(190,190,205)';
  x.lineWidth = R * 0.08;
  x.lineCap = 'round';
  if (kind === 0) {
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      x.moveTo(-R * 0.3 + k * R * 0.3, R * 0.5);
      x.bezierCurveTo(-R * 0.45 + k * R * 0.3, R * 0.15, -R * 0.15 + k * R * 0.3, -R * 0.15, -R * 0.3 + k * R * 0.3, -R * 0.5);
      x.stroke();
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(220,170,240)';
    rr(x, -R * 0.3, -R * 0.1, R * 0.6, R * 0.6, R * 0.15);
    x.fill();
    x.fillStyle = 'rgb(240,200,90)';
    x.fillRect(-R * 0.1, -R * 0.3, R * 0.2, R * 0.2);
    for (let k = 0; k < 3; k++) disc(x, R * (0.25 + k * 0.12), -R * (0.35 + k * 0.08), R * 0.05, 'rgb(220,170,240)');
  } else {
    x.fillStyle = 'rgb(140,200,140)';
    rr(x, -R * 0.25, -R * 0.2, R * 0.5, R * 0.75, R * 0.1);
    x.fill();
    x.fillStyle = 'rgb(200,200,215)';
    x.fillRect(-R * 0.1, -R * 0.4, R * 0.2, R * 0.2);
    for (let k = 0; k < 4; k++) disc(x, R * (0.25 + k * 0.1), -R * (0.35 - (k % 2) * 0.1), R * 0.05, 'rgb(200,200,215)');
  }
  x.lineCap = 'butt';
}

const LABELS = ['Fume', 'Perfume', 'Fumigate'];

export const fum: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,12,18)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.9;
  x.fillStyle = 'rgb(90,70,50)';
  x.fillRect(0, gy, W, H * 0.025);
  for (let k = 0; k < 12; k++) x.fillRect((k / 12) * W, gy + H * 0.025, W * 0.03, H * 0.05);
  const go = smooth((tt - 1.0) / 2.4);
  const ex = lerp(W * 0.25, W * 0.62, go);
  const s = H * 0.5;
  const fire = 0.5 + 0.5 * Math.sin(tt * 6);
  glow(x, ex - s * 0.3, gy - s * 0.25, s * 0.3, '250,140,40', 0.3 + 0.3 * fire);
  x.fillStyle = 'rgb(60,70,110)';
  rr(x, ex - s * 0.55, gy - s * 0.65, s * 0.4, s * 0.55, s * 0.05);
  x.fill();
  rr(x, ex - s * 0.15, gy - s * 0.45, s * 0.7, s * 0.35, s * 0.15);
  x.fill();
  x.fillStyle = 'rgb(80,80,95)';
  x.fillRect(ex + s * 0.3, gy - s * 0.7, s * 0.12, s * 0.28);
  x.fillStyle = 'rgb(255,200,90)';
  x.fillRect(ex - s * 0.48, gy - s * 0.58, s * 0.25, s * 0.15);
  const rot = (tt - 1.0) * 10 * (go < 1 ? 1 : 0);
  for (const wx of [-0.4, 0.0, 0.35]) {
    disc(x, ex + wx * s, gy - s * 0.08, s * 0.1, 'rgb(200,60,60)');
    disc(x, ex + wx * s + Math.cos(rot) * s * 0.06, gy - s * 0.08 + Math.sin(rot) * s * 0.06, s * 0.025, 'rgb(240,220,200)');
  }
  // puffs from the stack: separate soft grey dots that swell and drift back
  for (let i = 0; i < 16; i++) {
    const st = 0.6 + i * 0.22;
    const u = (tt - st) / 1.6;
    if (u < 0 || u > 1) continue;
    const ox = lerp(W * 0.25, W * 0.62, smooth((st - 1.0) / 2.4)) + s * 0.36;
    const px = ox - u * W * 0.2 + rnd(i, 1) * 6;
    const py = gy - s * 0.75 - u * H * 0.35 + rnd(i, 2) * 5;
    disc(x, px, py, u < 0.35 ? dot(S) : dot(S) + u * H * 0.1, 'rgba(190,190,205,' + (0.9 - u * 0.8).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
