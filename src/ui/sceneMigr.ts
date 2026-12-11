/* Migr (move / wander) — a ~7s story scene: snow falls as separate dots over a bare winter field on the left; a flock of geese lifts off in a V and flies across low, the sky warming as they go, until they land by a sunny pond on the right; then three pictograms (Migrate, Immigrant, Emigrate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function house(x: CanvasRenderingContext2D, R: number, out: boolean): void {
  x.fillStyle = 'rgb(220,200,170)';
  x.fillRect(-R * 0.3, -R * 0.05, R * 0.5, R * 0.45);
  x.fillStyle = 'rgb(200,90,80)';
  x.beginPath();
  x.moveTo(-R * 0.38, -R * 0.05);
  x.lineTo(-R * 0.05, -R * 0.4);
  x.lineTo(R * 0.28, -R * 0.05);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(120,200,140)';
  const ax = out ? R * 0.28 : R * 0.52;
  const dir = out ? 1 : -1;
  x.fillRect(Math.min(ax, ax + dir * R * 0.16), R * 0.14, R * 0.16, R * 0.08);
  x.beginPath();
  x.moveTo(ax + dir * R * 0.16, R * 0.06);
  x.lineTo(ax + dir * R * 0.27, R * 0.18);
  x.lineTo(ax + dir * R * 0.16, R * 0.3);
  x.closePath();
  x.fill();
}

function goose(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number): void {
  x.fillStyle = 'rgb(200,195,185)';
  x.beginPath();
  x.ellipse(px, py, s * 0.45, s * 0.18, 0, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = 'rgb(60,60,60)';
  x.lineWidth = Math.max(1.4, s * 0.1);
  x.beginPath();
  x.moveTo(px + s * 0.35, py - s * 0.05);
  x.lineTo(px + s * 0.6, py - s * 0.18);
  x.stroke();
  x.fillStyle = 'rgb(170,165,155)';
  x.beginPath();
  x.moveTo(px - s * 0.15, py);
  x.lineTo(px + s * 0.15, py);
  x.lineTo(px - s * 0.05, py - s * (0.15 + 0.4 * flap));
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    goose(x, -R * 0.08, R * 0.05, R * 0.8, 0.6);
    x.fillStyle = 'rgb(120,200,140)';
    x.beginPath();
    x.moveTo(R * 0.3, R * 0.25);
    x.lineTo(R * 0.5, R * 0.35);
    x.lineTo(R * 0.3, R * 0.45);
    x.closePath();
    x.fill();
    x.fillRect(-R * 0.4, R * 0.32, R * 0.7, R * 0.06);
  } else if (kind === 1) {
    house(x, R, false);
  } else {
    house(x, R, true);
  }
}

const LABELS = ['Migrate', 'Immigrant', 'Emigrate'];

export const migr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,32)';
  x.fillRect(0, 0, W, H);

  const fly = smooth((tt - 0.8) / 2.8);
  // warm wash spreading from the right as they travel
  x.fillStyle = 'rgba(250,180,100,' + (0.18 * fly).toFixed(3) + ')';
  x.fillRect(0, H * 0.35, W, H * 0.65);
  const ground = H * 0.86;
  x.fillStyle = 'rgb(225,230,240)';
  x.fillRect(0, ground, W * 0.45, H - ground);
  x.fillStyle = 'rgb(80,150,80)';
  x.fillRect(W * 0.45, ground, W * 0.55, H - ground);
  x.fillStyle = 'rgb(70,140,210)';
  x.beginPath();
  x.ellipse(W * 0.78, ground + H * 0.04, W * 0.12, H * 0.05, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, W * 0.93, H * 0.5, H * 0.08, 'rgb(250,200,80)');
  // bare tree on the snowy side
  x.strokeStyle = 'rgb(110,80,60)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(W * 0.1, ground);
  x.lineTo(W * 0.1, H * 0.58);
  x.moveTo(W * 0.1, H * 0.66);
  x.lineTo(W * 0.15, H * 0.56);
  x.stroke();
  // snow: separate dots falling on the cold side
  for (let i = 0; i < 50; i++) {
    const st = rnd(i, 1) * 5;
    const u = (tt - st) / 1.6;
    if (u < 0 || u > 1) continue;
    disc(x, rnd(i, 2) * W * 0.42, lerp(H * 0.38, ground, u) + Math.sin(u * 5 + i) * H * 0.015, dot(S), 'rgba(240,245,255,0.9)');
  }
  // the V of geese, low across the frame, landing by the pond
  const lx = lerp(W * 0.18, W * 0.72, fly);
  const ly = lerp(ground - H * 0.08, ground - H * 0.06, fly) - Math.sin(fly * Math.PI) * H * 0.3;
  const flap = still || fly >= 1 ? 0.1 : 0.5 + 0.5 * Math.sin(tt * 14);
  const offs: [number, number][] = [[0, 0], [-1, 1], [-1, -1], [-2, 2], [-2, -2]];
  for (const [ox, oy] of offs) {
    const spread = lerp(1, 0.6, smooth((tt - 3.4) / 0.4));
    goose(x, lx + ox * W * 0.045 * spread, ly + oy * H * 0.035 * spread + Math.abs(oy) * H * 0.01, H * 0.14, flap);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
