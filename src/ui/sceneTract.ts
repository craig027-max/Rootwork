/* Tract (pull) — a ~7s story scene: a kid finds big leaves poking out of the soil; they grab the leaves and lean back, tugging, until a giant turnip pops free and clumps of soil fly off as separate dots; then three pictograms (Tractor, Attract, Extract) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(220,80,70)';
    x.fillRect(-R * 0.45, -R * 0.1, R * 0.7, R * 0.28);
    x.fillRect(-R * 0.1, -R * 0.42, R * 0.32, R * 0.34);
    x.fillStyle = 'rgb(170,210,240)';
    x.fillRect(-R * 0.04, -R * 0.36, R * 0.2, R * 0.18);
    disc(x, R * 0.12, R * 0.25, R * 0.25, 'rgb(40,40,50)');
    disc(x, -R * 0.36, R * 0.32, R * 0.16, 'rgb(40,40,50)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(230,80,80)';
    x.lineWidth = Math.max(3, R * 0.24);
    x.beginPath();
    x.arc(0, -R * 0.05, R * 0.3, 0, Math.PI);
    x.stroke();
    x.fillStyle = 'rgb(220,225,235)';
    x.fillRect(-R * 0.42, -R * 0.42, R * 0.24, R * 0.32);
    x.fillRect(R * 0.18, -R * 0.42, R * 0.24, R * 0.32);
  } else {
    x.fillStyle = 'rgb(245,245,250)';
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.35);
    x.quadraticCurveTo(0, -R * 0.5, R * 0.3, -R * 0.35);
    x.lineTo(R * 0.24, R * 0.05);
    x.lineTo(R * 0.14, R * 0.45);
    x.lineTo(0, R * 0.1);
    x.lineTo(-R * 0.14, R * 0.45);
    x.lineTo(-R * 0.24, R * 0.05);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Tractor', 'Attract', 'Extract'];

export const tract: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,30)';
  x.fillRect(0, 0, W, H);

  const soil = H * 0.78;
  x.fillStyle = 'rgb(100,70,45)';
  x.fillRect(0, soil, W, H - soil);
  const tug = still ? 0 : Math.sin(tt * 9) * smooth((tt - 0.8) / 0.3) * (1 - smooth((tt - 2.5) / 0.1));
  const pop = easeBack((tt - 2.5) / 0.5);
  const lift = Math.max(0, pop) * H * 0.2;
  // the turnip: buried, then popped up out of the ground
  const tx = W * 0.56;
  const ty = soil + H * 0.1 - lift;
  x.fillStyle = 'rgb(240,235,240)';
  disc(x, tx, ty, H * 0.1, 'rgb(240,230,240)');
  x.fillStyle = 'rgb(180,90,170)';
  x.beginPath();
  x.arc(tx, ty, H * 0.1, Math.PI, 0);
  x.fill();
  x.fillStyle = 'rgb(240,230,240)';
  x.beginPath();
  x.moveTo(tx - H * 0.03, ty + H * 0.08);
  x.lineTo(tx + H * 0.03, ty + H * 0.08);
  x.lineTo(tx, ty + H * 0.17);
  x.closePath();
  x.fill();
  // soil covers the buried part until it pops
  if (pop <= 0) {
    x.fillStyle = 'rgb(100,70,45)';
    x.fillRect(tx - H * 0.12, soil, H * 0.24, H * 0.25);
  }
  // leaves
  x.fillStyle = 'rgb(90,180,90)';
  for (let k = -1; k <= 1; k++) {
    x.beginPath();
    x.ellipse(tx + k * H * 0.05 + tug * H * 0.01, ty - H * 0.14, H * 0.03, H * 0.08, k * 0.4, 0, Math.PI * 2);
    x.fill();
  }
  // the kid leaning back, tugging on the leaves
  const lean = smooth((tt - 0.8) / 0.3) * (1 - smooth((tt - 2.5) / 0.3));
  const kx = W * 0.47 - lean * W * 0.03 + tug * W * 0.004;
  kid(x, kx, soil, H * 0.46, 'rgb(120,170,240)', smooth((tt - 2.8) / 0.4));
  x.strokeStyle = 'rgb(250,200,150)';
  x.lineWidth = Math.max(2, H * 0.03);
  x.beginPath();
  x.moveTo(kx + H * 0.05, soil - H * 0.24);
  x.lineTo(tx - H * 0.04, ty - H * 0.1);
  x.stroke();
  // soil clumps: separate dots flung out when it pops
  for (let i = 0; i < 50; i++) {
    const st = 2.5 + rnd(i, 1) * 0.6;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const dx = (rnd(i, 2) - 0.5) * W * 0.4;
    disc(x, tx + dx * u, soil - Math.sin(u * Math.PI) * H * (0.15 + rnd(i, 3) * 0.15), dot(S), 'rgb(150,110,70)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
