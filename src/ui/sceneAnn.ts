/* Ann (year) — a ~7s story scene: a young tree on a hill runs through the seasons — blossoms drift down in spring, it fills out green, gold leaves fall, then snow falls, each as separate dots — and a little cake with one candle lights up beside it; then three pictograms (Annual, Anniversary, Millennium) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function cake(x: CanvasRenderingContext2D, cx: number, base: number, s: number, flame: number): void {
  x.fillStyle = 'rgb(240,180,200)';
  x.fillRect(cx - s * 0.5, base - s * 0.45, s, s * 0.45);
  x.fillStyle = 'rgb(250,245,240)';
  x.fillRect(cx - s * 0.5, base - s * 0.5, s, s * 0.1);
  x.fillStyle = 'rgb(130,200,250)';
  x.fillRect(cx - s * 0.04, base - s * 0.8, s * 0.08, s * 0.3);
  if (flame > 0) disc(x, cx, base - s * 0.86, s * 0.08 * flame, 'rgb(250,200,80)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,240,245)';
    x.fillRect(-R * 0.42, -R * 0.35, R * 0.84, R * 0.8);
    x.fillStyle = 'rgb(230,90,90)';
    x.fillRect(-R * 0.42, -R * 0.35, R * 0.84, R * 0.2);
    x.fillStyle = 'rgb(150,150,170)';
    for (let k = 0; k < 6; k++) x.fillRect(-R * 0.32 + (k % 3) * R * 0.24, -R * 0.02 + Math.floor(k / 3) * R * 0.2, R * 0.14, R * 0.1);
  } else if (kind === 1) {
    cake(x, 0, R * 0.42, R * 0.85, 1);
  } else {
    const cols = ['rgb(200,150,100)', 'rgb(170,120,80)'];
    for (let k = 0; k < 5; k++) disc(x, 0, 0, R * (0.5 - k * 0.1), cols[k % 2] ?? 'rgb(200,150,100)');
    disc(x, 0, 0, R * 0.05, 'rgb(120,80,50)');
  }
}

const LABELS = ['Annual', 'Anniversary', 'Millennium'];

export const ann: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,18,30)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.88;
  x.fillStyle = 'rgb(50,80,55)';
  x.fillRect(0, ground, W, H - ground);
  // four seasons across the first four seconds
  const season = still ? 3.9 : Math.min(3.99, Math.max(0, (tt - 0.3) / 0.95));
  const sIdx = Math.floor(season);
  const tx = W * 0.42;
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(tx - W * 0.015, H * 0.6, W * 0.03, ground - H * 0.6);
  const crown = ['rgb(250,190,210)', 'rgb(80,170,90)', 'rgb(230,160,60)', 'rgb(120,110,100)'][sIdx] ?? 'rgb(80,170,90)';
  const full = sIdx === 3 ? 0.5 : 1;
  x.fillStyle = crown;
  x.beginPath();
  x.ellipse(tx, H * 0.55, W * 0.11 * full, H * 0.14 * full, 0, 0, Math.PI * 2);
  x.fill();
  if (sIdx === 3) {
    x.fillStyle = 'rgb(240,245,255)';
    x.fillRect(0, ground - H * 0.02, W, H * 0.03);
  }
  // falling bits for the season: separate dots (petals, leaves, snow)
  if (sIdx !== 1 || still) {
    const col = sIdx === 0 ? '250,190,210' : sIdx === 2 ? '230,160,60' : '240,245,255';
    const spread = sIdx === 3 ? W * 0.9 : W * 0.3;
    for (let i = 0; i < 60; i++) {
      const ph = (rnd(i, 1) + season * 1.7) % 1;
      const fx = (sIdx === 3 ? W * 0.05 : tx - spread / 2) + rnd(i, 2) * spread + Math.sin(ph * 6 + i) * W * 0.01;
      const fy = lerp(H * 0.42, ground, ph);
      disc(x, fx, fy, dot(S), 'rgba(' + col + ',0.9)');
    }
  }
  // the cake lights up once the year comes round
  const flame = smooth((tt - 4.0) / 0.3);
  cake(x, W * 0.66, ground, H * 0.26, still ? 1 : flame * (0.85 + 0.15 * Math.sin(tt * 14)));

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
