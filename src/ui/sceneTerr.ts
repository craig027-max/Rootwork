/* Terr (earth / land) — a ~7s story scene: a kid with a shovel stands on a bare mound of dirt; they dig and clods fly as separate dots, plant a seed, and a sprout pushes up and opens into a flower; then three pictograms (Territory, Terrain, Terrace) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
    x.fillStyle = 'rgb(130,95,60)';
    x.beginPath();
    x.ellipse(0, R * 0.4, R * 0.5, R * 0.2, 0, Math.PI, 0);
    x.fill();
    x.fillStyle = 'rgb(200,200,210)';
    x.fillRect(-R * 0.04, -R * 0.45, R * 0.07, R * 0.7);
    x.fillStyle = 'rgb(240,90,90)';
    x.beginPath();
    x.moveTo(R * 0.03, -R * 0.45);
    x.lineTo(R * 0.42, -R * 0.3);
    x.lineTo(R * 0.03, -R * 0.15);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(130,140,160)';
    x.beginPath();
    x.moveTo(-R * 0.52, R * 0.35);
    x.lineTo(-R * 0.15, -R * 0.38);
    x.lineTo(R * 0.08, R * 0.05);
    x.lineTo(R * 0.25, -R * 0.15);
    x.lineTo(R * 0.52, R * 0.35);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.moveTo(-R * 0.15, -R * 0.38);
    x.lineTo(-R * 0.25, -R * 0.18);
    x.lineTo(-R * 0.05, -R * 0.18);
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(110,190,100)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.5 + k * R * 0.33, R * 0.4 - (k + 1) * R * 0.26, R * 0.36, (k + 1) * R * 0.26);
  }
}

const LABELS = ['Territory', 'Terrain', 'Terrace'];

export const terr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,30)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.9;
  x.fillStyle = 'rgb(110,80,50)';
  x.beginPath();
  x.ellipse(W * 0.5, ground + H * 0.15, W * 0.38, H * 0.3, 0, Math.PI, 0);
  x.fill();
  x.fillRect(0, ground, W, H - ground);
  const top = ground - H * 0.15;
  // the kid digs beside the hole spot
  const dig = still ? 0 : Math.max(0, Math.sin(tt * 6)) * smooth((tt - 0.6) / 0.2) * (1 - smooth((tt - 2.0) / 0.2));
  const kx = W * 0.3;
  kid(x, kx, top + H * 0.02, H * 0.38, 'rgb(240,140,90)', smooth((tt - 3.4) / 0.4));
  x.strokeStyle = 'rgb(180,180,190)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(kx + H * 0.06, top - H * 0.2);
  x.lineTo(kx + H * 0.14 + dig * H * 0.04, top + dig * H * 0.03);
  x.stroke();
  // clods: separate dots tossed up while digging
  for (let i = 0; i < 50; i++) {
    const st = 0.6 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const dx = (0.2 + rnd(i, 2)) * W * 0.18;
    disc(x, W * 0.5 + dx * u, top - Math.sin(u * Math.PI) * H * (0.1 + rnd(i, 3) * 0.12) + u * H * 0.06, dot(S), 'rgb(150,110,70)');
  }
  // the sprout pushes up and opens into a flower
  const grow = smooth((tt - 2.4) / 1.0);
  const bloom = smooth((tt - 3.3) / 0.5);
  if (grow > 0) {
    const sx = W * 0.5;
    const tipY = top - H * 0.22 * grow;
    x.strokeStyle = 'rgb(90,180,90)';
    x.lineWidth = Math.max(2, H * 0.025);
    x.beginPath();
    x.moveTo(sx, top);
    x.lineTo(sx, tipY);
    x.stroke();
    x.fillStyle = 'rgb(90,180,90)';
    x.beginPath();
    x.ellipse(sx + H * 0.04, top - H * 0.08 * grow, H * 0.04, H * 0.02, -0.4, 0, Math.PI * 2);
    x.fill();
    if (bloom > 0) {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        disc(x, sx + Math.cos(a) * H * 0.04 * bloom, tipY + Math.sin(a) * H * 0.04 * bloom, H * 0.03 * bloom, 'rgb(250,140,170)');
      }
      disc(x, sx, tipY, H * 0.025 * bloom, 'rgb(250,220,90)');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
