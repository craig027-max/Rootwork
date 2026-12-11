/* Flu (flow) — a ~7s story scene: a dry, cracked stream bed winds across the ground; a trickle of water starts at the top, swells and runs all the way along it, droplets splash as separate dots, and a leaf boat sails down the new stream; then three pictograms (Fluid, Fluent, Influence) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(110,180,250)';
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.quadraticCurveTo(R * 0.4, 0, R * 0.3, R * 0.2);
    x.arc(0, R * 0.18, R * 0.3, 0, Math.PI);
    x.quadraticCurveTo(-R * 0.4, 0, 0, -R * 0.5);
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.ellipse(0, -R * 0.05, R * 0.5, R * 0.34, 0, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgb(90,150,230)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    for (let k = 0; k < 2; k++) {
      x.beginPath();
      for (let s = 0; s <= 8; s++) {
        const sx = -R * 0.32 + (s / 8) * R * 0.64;
        const sy = -R * 0.14 + k * R * 0.18 + Math.sin(s * 1.6) * R * 0.05;
        if (s === 0) x.moveTo(sx, sy); else x.lineTo(sx, sy);
      }
      x.stroke();
    }
  } else {
    disc(x, 0, 0, R * 0.16, 'rgb(250,210,90)');
    x.fillStyle = 'rgb(160,200,250)';
    for (let k = 0; k < 4; k++) {
      x.save();
      x.rotate((k * Math.PI) / 2);
      x.beginPath();
      x.moveTo(R * 0.24, 0);
      x.lineTo(R * 0.5, -R * 0.12);
      x.lineTo(R * 0.5, R * 0.12);
      x.closePath();
      x.fill();
      x.restore();
    }
  }
}

const LABELS = ['Fluid', 'Fluent', 'Influence'];

export const flu: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,18,24)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(120,95,65)';
  x.fillRect(0, H * 0.4, W, H * 0.6);
  // the winding bed: a wave path from upper-left to lower-right, under the badge row
  const pts: [number, number][] = [];
  for (let s = 0; s <= 30; s++) {
    const u = s / 30;
    pts.push([lerp(W * 0.02, W * 0.98, u), H * (0.66 + 0.17 * Math.sin(u * Math.PI * 2.2))]);
  }
  const trace = (k: number): void => {
    x.beginPath();
    const n = Math.max(1, Math.floor(k * 30));
    for (let s = 0; s <= n; s++) {
      const p = pts[s];
      if (!p) break;
      if (s === 0) x.moveTo(p[0], p[1]); else x.lineTo(p[0], p[1]);
    }
    x.stroke();
  };
  x.lineCap = 'round';
  x.strokeStyle = 'rgb(85,65,45)';
  x.lineWidth = H * 0.12;
  trace(1);
  const run = smooth((tt - 0.6) / 2.2);
  if (run > 0) {
    x.strokeStyle = 'rgb(70,140,220)';
    x.lineWidth = H * 0.09 * lerp(0.4, 1, run);
    trace(run);
  }
  // splashes: separate droplets thrown up along the water front and the banks
  for (let i = 0; i < 60; i++) {
    const st = 0.8 + rnd(i, 1) * 3.4;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const at = Math.min(smooth((st - 0.6) / 2.2), 1) * (0.3 + rnd(i, 2) * 0.7);
    const p = pts[Math.floor(at * 30)] ?? [W * 0.5, H * 0.6];
    disc(x, p[0] + (rnd(i, 3) - 0.5) * W * 0.06, p[1] - Math.sin(u * Math.PI) * H * 0.1, dot(S), 'rgba(190,225,255,' + (1 - u * 0.6).toFixed(3) + ')');
  }
  // the leaf boat sails down once the stream is full
  const sail = smooth((tt - 2.6) / 2.0);
  if (sail > 0) {
    const p = pts[Math.min(30, Math.floor(sail * 30))] ?? [W, H * 0.6];
    x.fillStyle = 'rgb(130,210,110)';
    x.beginPath();
    x.ellipse(p[0], p[1] - H * 0.01, H * 0.07, H * 0.03, 0.2, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgb(250,240,220)';
    x.beginPath();
    x.moveTo(p[0], p[1] - H * 0.13);
    x.lineTo(p[0], p[1] - H * 0.03);
    x.lineTo(p[0] + H * 0.06, p[1] - H * 0.03);
    x.closePath();
    x.fill();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
