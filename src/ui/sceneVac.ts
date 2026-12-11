/* Vac (void) — a ~7s story scene: a glass jar hums with drifting specks; a hand pump works, the specks scatter out through a hose and drift off one by one, and the jar sits empty and still; then three pictograms (Vacuum, Vacuous, Evacuate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(150,200,250)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    for (let i = 0; i < 40; i++) {
      const a = i * 0.4;
      const d = R * 0.06 + i * R * 0.013;
      if (i === 0) x.moveTo(Math.cos(a) * d, Math.sin(a) * d);
      else x.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(230,230,240)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.ellipse(R * 0.05, -R * 0.1, R * 0.5, R * 0.35, 0, 0, Math.PI * 2);
    x.stroke();
    disc(x, -R * 0.35, R * 0.4, R * 0.08, 'rgb(230,230,240)');
    disc(x, -R * 0.5, R * 0.55, R * 0.05, 'rgb(230,230,240)');
  } else {
    x.fillStyle = 'rgb(160,110,70)';
    x.fillRect(-R * 0.55, -R * 0.55, R * 0.55, R * 1.1);
    disc(x, -R * 0.1, 0, R * 0.06, 'rgb(250,210,90)');
    x.strokeStyle = 'rgb(130,230,160)';
    x.lineWidth = Math.max(1.8, R * 0.12);
    x.beginPath();
    x.moveTo(R * 0.1, 0);
    x.lineTo(R * 0.55, 0);
    x.moveTo(R * 0.35, -R * 0.2);
    x.lineTo(R * 0.55, 0);
    x.lineTo(R * 0.35, R * 0.2);
    x.stroke();
  }
}

const LABELS = ['Vacuum', 'Vacuous', 'Evacuate'];

export const vac: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,14,22)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const jx = W * 0.3;
  const jw = W * 0.16;
  const jh = H * 0.5;
  x.fillStyle = 'rgb(50,55,70)';
  x.fillRect(0, floor, W, H - floor);
  // specks inside the jar thin out as the pump works
  const out = smooth((tt - 1.2) / 2.2);
  for (let i = 0; i < 30; i++) {
    if (rnd(i, 4) < out) continue;
    const sx = jx - jw * 0.4 + rnd(i, 1) * jw * 0.8 + Math.sin(tt * 3 + i) * jw * 0.04;
    const sy = floor - jh * 0.1 - rnd(i, 2) * jh * 0.75 + Math.cos(tt * 2.6 + i) * jh * 0.03;
    disc(x, sx, sy, dot(S), 'rgba(170,220,250,0.9)');
  }
  x.strokeStyle = 'rgb(200,220,240)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.rect(jx - jw / 2, floor - jh, jw, jh);
  x.stroke();
  x.fillStyle = 'rgb(120,130,150)';
  x.fillRect(jx - jw * 0.6, floor - jh - H * 0.06, jw * 1.2, H * 0.06);
  // the hose and the pump
  const px = W * 0.7;
  x.strokeStyle = 'rgb(90,180,140)';
  x.lineWidth = Math.max(2.4, H * 0.03);
  x.beginPath();
  x.moveTo(jx + jw * 0.3, floor - jh - H * 0.06);
  x.quadraticCurveTo(W * 0.48, floor - jh - H * 0.2, px - W * 0.03, floor - H * 0.3);
  x.stroke();
  const pump = still ? 0 : Math.max(0, Math.sin((tt - 1.2) * 7)) * (tt > 1.2 && tt < 3.6 ? 1 : 0);
  x.fillStyle = 'rgb(200,90,80)';
  x.fillRect(px - W * 0.03, floor - H * 0.45, W * 0.06, H * 0.45);
  x.fillStyle = 'rgb(220,220,230)';
  x.fillRect(px - W * 0.006, floor - H * 0.58 + pump * H * 0.12, W * 0.012, H * 0.18);
  x.fillRect(px - W * 0.05, floor - H * 0.6 + pump * H * 0.12, W * 0.1, H * 0.04);
  // drawn-out specks drift away from the pump vent: separate scattered dots
  for (let i = 0; i < 34; i++) {
    const st = 1.3 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 1.3;
    if (u < 0 || u > 1) continue;
    const ex = lerp(px + W * 0.04, W * (0.8 + rnd(i, 2) * 0.18), u);
    const ey = floor - H * (0.15 + rnd(i, 3) * 0.3) - Math.sin(u * 3 + i) * H * 0.05;
    disc(x, ex, ey, dot(S), 'rgba(170,220,250,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
