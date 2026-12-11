/* Ad (toward) — a ~7s story scene: a big horseshoe magnet sits in the dark beside scattered metal balls; it switches on with a glow, and the balls roll and hop toward it one after another until they cling to its tips, with separate spark specks; then three pictograms (Advance, Adjacent, Admit) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(140,220,160)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.15);
    x.lineTo(R * 0.1, -R * 0.15);
    x.lineTo(R * 0.1, -R * 0.4);
    x.lineTo(R * 0.55, 0);
    x.lineTo(R * 0.1, R * 0.4);
    x.lineTo(R * 0.1, R * 0.15);
    x.lineTo(-R * 0.5, R * 0.15);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,190,250)';
    x.fillRect(-R * 0.5, -R * 0.25, R * 0.48, R * 0.5);
    x.fillStyle = 'rgb(250,180,100)';
    x.fillRect(R * 0.02, -R * 0.25, R * 0.48, R * 0.5);
  } else {
    x.fillStyle = 'rgb(250,210,110)';
    x.fillRect(-R * 0.55, -R * 0.3, R * 1.1, R * 0.6);
    disc(x, -R * 0.55, 0, R * 0.12, 'rgb(20,20,40)');
    disc(x, R * 0.55, 0, R * 0.12, 'rgb(20,20,40)');
    x.strokeStyle = 'rgb(60,160,90)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.beginPath();
    x.moveTo(-R * 0.2, 0);
    x.lineTo(-R * 0.03, R * 0.15);
    x.lineTo(R * 0.25, -R * 0.15);
    x.stroke();
  }
}

const LABELS = ['Advance', 'Adjacent', 'Admit'];

export const adPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,14,22)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(45,45,60)';
  x.fillRect(0, floor - H * 0.05, W, H * 0.05);
  const mx = W * 0.8;
  const my = floor - H * 0.3;
  const on = smooth((tt - 0.8) / 0.3);
  if (on > 0.01) {
    x.fillStyle = 'rgba(250,120,120,' + (0.15 * on).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(mx - W * 0.06, my, W * 0.1, H * 0.25, 0, 0, Math.PI * 2);
    x.fill();
  }
  // the horseshoe magnet, opening to the left
  x.strokeStyle = 'rgb(220,60,70)';
  x.lineWidth = Math.max(5, H * 0.1);
  x.beginPath();
  x.arc(mx, my, H * 0.16, -Math.PI / 2, Math.PI / 2);
  x.stroke();
  x.fillStyle = 'rgb(220,220,230)';
  x.fillRect(mx - W * 0.06, my - H * 0.21, W * 0.06, H * 0.1);
  x.fillRect(mx - W * 0.06, my + H * 0.11, W * 0.06, H * 0.1);
  // metal balls roll toward the tips
  const n = 6;
  for (let k = 0; k < n; k++) {
    const pull = smooth((tt - 1.1 - k * 0.3) / 0.9);
    const x0 = W * (0.06 + k * 0.08);
    const tipY = k % 2 ? my + H * 0.16 : my - H * 0.16;
    const tx = mx - W * 0.08 - Math.floor(k / 2) * H * 0.1;
    const bx = lerp(x0, tx, pull);
    const by = lerp(floor - H * 0.1, tipY, pull) - Math.sin(pull * Math.PI) * H * 0.08;
    disc(x, bx, by, H * 0.05, 'rgb(190,195,210)');
    disc(x, bx - H * 0.015, by - H * 0.015, H * 0.015, 'rgb(250,250,255)');
  }
  // sparks as they snap on: separate dots
  for (let i = 0; i < 44; i++) {
    const k = i % n;
    const st = 1.9 + k * 0.3 + rnd(i, 1) * 0.5;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const tipY = k % 2 ? my + H * 0.16 : my - H * 0.16;
    const tx = mx - W * 0.08 - Math.floor(k / 2) * H * 0.1;
    const a = rnd(i, 2) * Math.PI * 2;
    const d = u * H * (0.08 + rnd(i, 3) * 0.12);
    disc(x, tx + Math.cos(a) * d * 1.4, tipY + Math.sin(a) * d, dot(S), 'rgba(255,' + (i % 2 ? '220,120' : '160,160') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
