/* Naut (sailor) — a ~7s story scene: a little sailboat sits becalmed on a glassy sea with its sail hanging limp and a kid captain at the tiller; a breeze arrives, the sail fills out, and the boat surges across the water throwing up spray as separate dots while gulls wheel overhead; then three pictograms (Astronaut, Nautical, Aeronautics) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(235,235,245)';
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.quadraticCurveTo(R * 0.22, -R * 0.2, R * 0.16, R * 0.25);
    x.lineTo(-R * 0.16, R * 0.25);
    x.quadraticCurveTo(-R * 0.22, -R * 0.2, 0, -R * 0.5);
    x.fill();
    disc(x, 0, -R * 0.12, R * 0.08, 'rgb(120,190,250)');
    disc(x, 0, R * 0.36, R * 0.1, 'rgb(250,170,60)');
    disc(x, -R * 0.35, -R * 0.35, R * 0.04, 'rgb(250,250,220)');
    disc(x, R * 0.38, -R * 0.1, R * 0.04, 'rgb(250,250,220)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(190,200,220)';
    x.lineWidth = Math.max(2, R * 0.1);
    x.beginPath();
    x.arc(0, -R * 0.36, R * 0.09, 0, Math.PI * 2);
    x.moveTo(0, -R * 0.27);
    x.lineTo(0, R * 0.42);
    x.moveTo(-R * 0.2, -R * 0.12);
    x.lineTo(R * 0.2, -R * 0.12);
    x.moveTo(-R * 0.36, R * 0.15);
    x.quadraticCurveTo(-R * 0.3, R * 0.42, 0, R * 0.42);
    x.quadraticCurveTo(R * 0.3, R * 0.42, R * 0.36, R * 0.15);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(220,225,240)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.48, R * 0.1, 0, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.05, -R * 0.05);
    x.lineTo(R * 0.15, -R * 0.42);
    x.lineTo(R * 0.25, -R * 0.42);
    x.lineTo(R * 0.15, 0);
    x.closePath();
    x.moveTo(-R * 0.05, R * 0.05);
    x.lineTo(R * 0.15, R * 0.42);
    x.lineTo(R * 0.25, R * 0.42);
    x.lineTo(R * 0.15, 0);
    x.closePath();
    x.fill();
    x.fillRect(-R * 0.48, -R * 0.2, R * 0.08, R * 0.2);
  }
}

const LABELS = ['Astronaut', 'Nautical', 'Aeronautics'];

export const naut: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,20,34)';
  x.fillRect(0, 0, W, H);

  const sea = H * 0.74;
  const breeze = smooth((tt - 1.0) / 0.5);
  const go = smooth((tt - 1.3) / 2.6);
  const wob = still ? 0 : tt;
  x.fillStyle = 'rgb(30,80,140)';
  x.beginPath();
  x.moveTo(0, H);
  for (let s = 0; s <= 24; s++) {
    const sx = (s / 24) * W;
    x.lineTo(sx, sea + Math.sin(s * 1.1 + wob * 3) * H * 0.012 * (0.3 + breeze));
  }
  x.lineTo(W, H);
  x.closePath();
  x.fill();
  // the boat moving left to right
  const bx = lerp(W * 0.18, W * 0.72, go);
  const by = sea + Math.sin(wob * 4) * H * 0.008;
  x.fillStyle = 'rgb(200,120,70)';
  x.beginPath();
  x.moveTo(bx - W * 0.1, by - H * 0.05);
  x.lineTo(bx + W * 0.1, by - H * 0.05);
  x.lineTo(bx + W * 0.07, by + H * 0.03);
  x.lineTo(bx - W * 0.07, by + H * 0.03);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(220,220,230)';
  x.fillRect(bx - W * 0.004, by - H * 0.38, W * 0.008, H * 0.33);
  // the sail: limp, then billowing
  x.fillStyle = 'rgb(245,245,250)';
  x.beginPath();
  x.moveTo(bx, by - H * 0.37);
  x.quadraticCurveTo(bx + W * (0.01 + 0.08 * breeze), by - H * 0.2, bx, by - H * 0.07);
  x.lineTo(bx + W * 0.005, by - H * 0.07);
  x.closePath();
  x.fill();
  // captain
  disc(x, bx - W * 0.06, by - H * 0.1, H * 0.035, 'rgb(250,200,150)');
  x.fillStyle = 'rgb(40,60,120)';
  x.fillRect(bx - W * 0.075, by - H * 0.145, W * 0.03, H * 0.02);
  // gulls: two simple V shapes circling low
  for (let k = 0; k < 2; k++) {
    const a = (still ? 1 : tt * 0.8) + k * Math.PI;
    const gx = W * (0.5 + 0.25 * Math.cos(a));
    const gy = H * (0.45 + 0.04 * Math.sin(a * 2));
    x.strokeStyle = 'rgb(235,235,240)';
    x.lineWidth = Math.max(1.4, H * 0.015);
    x.beginPath();
    x.moveTo(gx - H * 0.04, gy - H * 0.02);
    x.lineTo(gx, gy);
    x.lineTo(gx + H * 0.04, gy - H * 0.02);
    x.stroke();
  }
  // spray: separate dots thrown off the bow while it surges
  for (let i = 0; i < 56; i++) {
    const st = 1.4 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const g = smooth((st - 1.3) / 2.6);
    const sx = lerp(W * 0.18, W * 0.72, g) + W * 0.1 + u * W * (0.02 + rnd(i, 2) * 0.06);
    disc(x, sx, sea - H * 0.02 - Math.sin(u * Math.PI) * H * (0.05 + rnd(i, 3) * 0.08), dot(S), 'rgba(220,240,255,' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
