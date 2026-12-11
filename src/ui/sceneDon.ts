/* Don (give) — a ~7s story scene: a wrapped box with a bow sits in the dark; one little figure
   carries it across to another, whose face lights up; the lid pops and separate confetti dots burst
   out, and a heart floats up between them; then three pictograms (Donate, Donor, Pardon) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function heart(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(px, py + s * 0.35);
  x.bezierCurveTo(px - s * 0.6, py - s * 0.05, px - s * 0.3, py - s * 0.55, px, py - s * 0.2);
  x.bezierCurveTo(px + s * 0.3, py - s * 0.55, px + s * 0.6, py - s * 0.05, px, py + s * 0.35);
  x.fill();
}

function box(x: CanvasRenderingContext2D, px: number, py: number, s: number, lid: number): void {
  x.fillStyle = 'rgb(120,190,250)';
  x.fillRect(px - s / 2, py - s, s, s);
  x.fillStyle = 'rgb(250,90,110)';
  x.fillRect(px - s * 0.08, py - s, s * 0.16, s);
  x.save();
  x.translate(px, py - s - lid * s * 0.5);
  x.rotate(-lid * 0.6);
  x.fillStyle = 'rgb(140,205,255)';
  x.fillRect(-s * 0.58, -s * 0.18, s * 1.16, s * 0.18);
  disc(x, -s * 0.12, -s * 0.26, s * 0.12, 'rgb(250,90,110)');
  disc(x, s * 0.12, -s * 0.26, s * 0.12, 'rgb(250,90,110)');
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,160,110)';
    x.fillRect(-R * 0.5, 0, R * 1.0, R * 0.5);
    x.fillStyle = 'rgb(60,40,30)';
    x.fillRect(-R * 0.25, -R * 0.02, R * 0.5, R * 0.08);
    heart(x, 0, -R * 0.35, R * 0.55, 'rgb(240,90,120)');
  } else if (kind === 1) {
    disc(x, 0, -R * 0.3, R * 0.2, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(120,180,240)';
    x.fillRect(-R * 0.3, -R * 0.05, R * 0.6, R * 0.55);
    heart(x, 0, R * 0.2, R * 0.35, 'rgb(240,90,120)');
  } else {
    x.strokeStyle = 'rgb(200,170,120)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.moveTo(-R * 0.35, R * 0.55);
    x.lineTo(-R * 0.35, -R * 0.55);
    x.stroke();
    x.fillStyle = 'rgb(250,250,255)';
    x.beginPath();
    x.moveTo(-R * 0.35, -R * 0.55);
    x.quadraticCurveTo(R * 0.1, -R * 0.7, R * 0.5, -R * 0.45);
    x.lineTo(R * 0.5, -R * 0.05);
    x.quadraticCurveTo(R * 0.1, -R * 0.25, -R * 0.35, -R * 0.1);
    x.closePath();
    x.fill();
  }
}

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

const LABELS = ['Donate', 'Donor', 'Pardon'];

export const don: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,10,24)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.94;
  const giverX = W * 0.22;
  const getterX = W * 0.78;
  const s = H * 0.6;
  kid(x, giverX, floor, s, 'rgb(240,140,90)', 0.5);
  kid(x, getterX, floor, s, 'rgb(120,200,140)', smooth((tt - 2.4) / 0.4));
  const pass = smooth((tt - 0.9) / 1.4);
  const bxp = lerp(giverX + s * 0.25, getterX - s * 0.25, pass);
  const byp = floor - s * 0.35 - Math.sin(pass * Math.PI) * H * 0.1;
  const lid = easeBack((tt - 2.6) / 0.4);
  box(x, bxp, byp, H * 0.22, Math.min(1.2, lid));
  // confetti bursts out: separate dots
  const cols = ['250,90,110', '250,210,80', '120,200,250', '140,230,150', '220,140,250'];
  for (let i = 0; i < 34; i++) {
    const st = 2.7 + rnd(i, 1) * 0.4;
    const u = (tt - st) / 1.1;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.15 + rnd(i, 2) * 0.7);
    const d = u * H * (0.2 + rnd(i, 3) * 0.25);
    disc(x, bxp + Math.cos(a) * d * 1.5, byp - H * 0.22 + Math.sin(a) * d + u * u * H * 0.3, dot(S), 'rgba(' + cols[i % 5] + ',' + (1 - u * 0.5).toFixed(3) + ')');
  }
  const hp = smooth((tt - 3.2) / 0.8);
  if (hp > 0.01) heart(x, (giverX + getterX) / 2, lerp(floor - s * 0.5, floor - s * 0.8, hp), H * 0.16, 'rgba(240,90,120,' + Math.min(1, hp * 2).toFixed(3) + ')');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
