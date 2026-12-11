/* Mort (death) — a gentle ~7s story scene: a tall sunflower stands bright in the evening; it slowly droops as the light fades and lets its seeds fall as separate dots, and by morning small new sprouts rise from the soil beside it; then three pictograms (Mortal, Immortal, Mortuary) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(110,170,100)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.moveTo(0, R * 0.48);
    x.quadraticCurveTo(0, -R * 0.2, R * 0.3, -R * 0.1);
    x.stroke();
    disc(x, R * 0.32, R * 0.02, R * 0.18, 'rgb(220,170,80)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(70,150,90)';
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      x.moveTo(0, -R * 0.5 + k * R * 0.25);
      x.lineTo(R * (0.25 + k * 0.08), -R * 0.15 + k * R * 0.25);
      x.lineTo(-R * (0.25 + k * 0.08), -R * 0.15 + k * R * 0.25);
      x.closePath();
      x.fill();
    }
    x.fillStyle = 'rgb(120,85,60)';
    x.fillRect(-R * 0.06, R * 0.35, R * 0.12, R * 0.15);
  } else {
    x.fillStyle = 'rgb(160,165,180)';
    x.fillRect(-R * 0.5, R * 0.15, R, R * 0.25);
    x.fillStyle = 'rgb(240,240,250)';
    disc(x, -R * 0.1, -R * 0.02, R * 0.12, 'rgb(240,240,250)');
    disc(x, R * 0.1, -R * 0.02, R * 0.12, 'rgb(240,240,250)');
    disc(x, 0, -R * 0.16, R * 0.12, 'rgb(240,240,250)');
    disc(x, 0, -R * 0.03, R * 0.07, 'rgb(250,210,90)');
    x.strokeStyle = 'rgb(110,170,100)';
    x.lineWidth = Math.max(1.5, R * 0.07);
    x.beginPath();
    x.moveTo(0, R * 0.05);
    x.lineTo(R * 0.25, R * 0.15);
    x.stroke();
  }
}

const LABELS = ['Mortal', 'Immortal', 'Mortuary'];

export const mort: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,18,30)';
  x.fillRect(0, 0, W, H);

  const soil = H * 0.86;
  const dusk = smooth((tt - 0.6) / 1.6) * (1 - smooth((tt - 2.8) / 0.8));
  // the evening light dims, then morning comes back
  x.fillStyle = 'rgba(250,160,90,' + (0.2 * (1 - dusk)).toFixed(3) + ')';
  x.fillRect(0, H * 0.35, W, H * 0.65);
  x.fillStyle = 'rgb(90,65,45)';
  x.fillRect(0, soil, W, H - soil);
  // the sunflower droops over the first half
  const droop = smooth((tt - 0.6) / 2.0);
  const fx = W * 0.4;
  const hx = fx + droop * W * 0.06;
  const hy = lerp(H * 0.44, H * 0.58, droop);
  x.strokeStyle = 'rgb(100,160,80)';
  x.lineWidth = Math.max(2, H * 0.03);
  x.beginPath();
  x.moveTo(fx, soil);
  x.quadraticCurveTo(fx, hy - H * 0.04, hx, hy);
  x.stroke();
  const petal = lerp(1, 0.6, droop);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    disc(x, hx + Math.cos(a) * H * 0.07, hy + Math.sin(a) * H * 0.07, H * 0.035 * petal, droop > 0.6 ? 'rgb(200,150,70)' : 'rgb(250,200,60)');
  }
  disc(x, hx, hy, H * 0.05, 'rgb(110,70,40)');
  // seeds: separate dots dropping to the soil
  for (let i = 0; i < 50; i++) {
    const st = 1.4 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 0.7;
    if (u < 0) continue;
    const sx = hx + (rnd(i, 2) - 0.5) * W * 0.22 * Math.min(1, u);
    const sy = u >= 1 ? soil + H * 0.02 : lerp(hy, soil + H * 0.02, u * u);
    if (u > 1 && tt > 4.0) continue;
    disc(x, sx, sy, dot(S), 'rgb(60,40,30)');
  }
  // morning: new sprouts rise
  const sprout = smooth((tt - 3.4) / 0.8);
  for (let k = 0; k < 4; k++) {
    if (sprout <= 0) break;
    const sx = W * (0.5 + k * 0.08);
    const top = soil - H * 0.12 * sprout * (0.7 + 0.1 * k);
    x.strokeStyle = 'rgb(120,200,110)';
    x.lineWidth = Math.max(1.6, H * 0.02);
    x.beginPath();
    x.moveTo(sx, soil);
    x.lineTo(sx, top);
    x.stroke();
    x.fillStyle = 'rgb(120,200,110)';
    x.beginPath();
    x.ellipse(sx - H * 0.025, top, H * 0.025, H * 0.012, 0.4, 0, Math.PI * 2);
    x.ellipse(sx + H * 0.025, top, H * 0.025, H * 0.012, -0.4, 0, Math.PI * 2);
    x.fill();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
