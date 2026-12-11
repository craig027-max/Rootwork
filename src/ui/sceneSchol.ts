/* Schol (school) — a ~7s story scene: a bell swings in the dark and rings out separate sound dots,
   a little building with a flag lights up, and small figures with backpacks hurry in through its
   door one by one; then three pictograms (scholar, scholastic, scholarship) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { disc, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function fig(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string): void {
  disc(x, px, py - s * 0.55, s * 0.26, 'rgb(' + c + ')');
  x.fillStyle = 'rgb(' + c + ')';
  rr(x, px - s * 0.28, py - s * 0.24, s * 0.56, s * 0.6, s * 0.2);
  x.fill();
}

function cap(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(60,70,110)';
  x.beginPath();
  x.moveTo(px - s * 0.55, py);
  x.lineTo(px, py - s * 0.25);
  x.lineTo(px + s * 0.55, py);
  x.lineTo(px, py + s * 0.25);
  x.closePath();
  x.fill();
  x.fillRect(px - s * 0.28, py + s * 0.05, s * 0.56, s * 0.25);
  x.strokeStyle = 'rgb(255,200,60)';
  x.lineWidth = Math.max(1.5, s * 0.05);
  x.beginPath();
  x.moveTo(px, py);
  x.lineTo(px + s * 0.45, py + s * 0.1);
  x.lineTo(px + s * 0.45, py + s * 0.4);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) cap(x, 0, -R * 0.05, R * 1.1);
  else if (kind === 1) {
    for (const sx of [-1, 1]) {
      x.fillStyle = sx < 0 ? 'rgb(240,240,250)' : 'rgb(225,225,240)';
      x.beginPath();
      x.moveTo(0, -R * 0.3);
      x.quadraticCurveTo(sx * R * 0.3, -R * 0.45, sx * R * 0.6, -R * 0.35);
      x.lineTo(sx * R * 0.6, R * 0.35);
      x.quadraticCurveTo(sx * R * 0.3, R * 0.25, 0, R * 0.4);
      x.closePath();
      x.fill();
    }
  } else {
    x.fillStyle = 'rgb(245,230,190)';
    rr(x, -R * 0.55, -R * 0.2, R * 1.1, R * 0.4, R * 0.15);
    x.fill();
    disc(x, R * 0.1, R * 0.25, R * 0.16, 'rgb(240,80,90)');
    x.fillStyle = 'rgb(240,80,90)';
    x.fillRect(R * 0.0, R * 0.3, R * 0.07, R * 0.3);
    x.fillRect(R * 0.13, R * 0.3, R * 0.07, R * 0.3);
  }
}

const LABELS = ['Scholar', 'Scholastic', 'Scholarship'];
const KIDS = ['250,180,190', '140,200,250', '255,210,110', '140,210,150'];

export const schol: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,14,24)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const hx = W * 0.62;
  const s = H * 0.6;
  const lit = smooth((tt - 0.9) / 0.5);
  x.fillStyle = 'rgb(' + Math.round(lerp(50, 200, lit)) + ',' + Math.round(lerp(40, 90, lit)) + ',' + Math.round(lerp(50, 80, lit)) + ')';
  x.fillRect(hx - s * 0.55, gy - s * 0.6, s * 1.1, s * 0.6);
  x.fillStyle = 'rgb(' + Math.round(lerp(40, 120, lit)) + ',50,50)';
  x.beginPath();
  x.moveTo(hx - s * 0.65, gy - s * 0.58);
  x.lineTo(hx, gy - s * 0.95);
  x.lineTo(hx + s * 0.65, gy - s * 0.58);
  x.fill();
  for (const wx of [-0.35, 0.35]) {
    x.fillStyle = lit > 0.5 ? 'rgb(255,220,120)' : 'rgb(40,40,50)';
    x.fillRect(hx + wx * s - s * 0.1, gy - s * 0.45, s * 0.2, s * 0.15);
  }
  x.fillStyle = 'rgb(90,60,40)';
  x.fillRect(hx - s * 0.1, gy - s * 0.3, s * 0.2, s * 0.3);
  // the bell on the roof rings out separate sound dots
  const bx = hx;
  const by = gy - s * 0.78;
  const swing = tt > 0.3 && tt < 1.8 ? Math.sin(tt * 14) * 0.4 : 0;
  x.save();
  x.translate(bx, by);
  x.rotate(swing);
  x.fillStyle = 'rgb(255,206,90)';
  x.beginPath();
  x.moveTo(-s * 0.08, s * 0.07);
  x.quadraticCurveTo(-s * 0.07, -s * 0.09, 0, -s * 0.09);
  x.quadraticCurveTo(s * 0.07, -s * 0.09, s * 0.08, s * 0.07);
  x.fill();
  x.restore();
  for (let i = 0; i < 14; i++) {
    const st = 0.4 + (i % 7) * 0.18;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.15 + (i / 14) * 0.7) + rnd(i, 1) * 0.1;
    const r = s * (0.15 + u * 0.5);
    disc(x, bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.7, dot(S), 'rgba(255,220,120,' + (1 - u).toFixed(3) + ')');
  }
  // figures hurry in through the door
  KIDS.forEach((c, k) => {
    const u = (tt - (1.6 + k * 0.45)) / 1.0;
    if (u < 0 || u > 1.05) return;
    const px = lerp(-W * 0.05, hx, Math.min(1, u));
    const sz = H * 0.3 * (1 - Math.max(0, u - 0.85) * 4);
    if (sz <= 1) return;
    fig(x, px, gy - Math.abs(Math.sin(u * 20)) * H * 0.02, sz, c);
    x.fillStyle = 'rgb(240,90,90)';
    x.fillRect(px - sz * 0.42, gy - sz * 0.22, sz * 0.16, sz * 0.36);
  });

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
