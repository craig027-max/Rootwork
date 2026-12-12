/* Fid (faith · loyalty) — a ~7s story scene: a dog sits waiting faithfully by a front door as the sky fades from day to night and the stars come out; at last the door opens with a glow, the kid steps home and the dog leaps up wagging, separate heart-coloured dots bubbling up; then three pictograms (Fidelity, Confide, Bonafide) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function heart(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string): void {
  disc(x, cx - r * 0.45, cy - r * 0.2, r * 0.5, c);
  disc(x, cx + r * 0.45, cy - r * 0.2, r * 0.5, c);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(cx - r * 0.92, cy - r * 0.05);
  x.lineTo(cx, cy + r * 0.85);
  x.lineTo(cx + r * 0.92, cy - r * 0.05);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    heart(x, -R * 0.1, 0, R * 0.2, 'rgb(240,90,120)');
    heart(x, R * 0.12, R * 0.04, R * 0.2, 'rgb(250,150,170)');
  } else if (kind === 1) {
    disc(x, -R * 0.16, 0, R * 0.14, 'rgb(240,200,160)');
    disc(x, R * 0.18, 0, R * 0.14, 'rgb(200,150,110)');
    ell(x, R * 0.0, -R * 0.02, R * 0.05, R * 0.09, 'rgb(240,200,160)');
  } else {
    disc(x, 0, -R * 0.06, R * 0.22, 'rgb(250,200,60)');
    disc(x, 0, -R * 0.06, R * 0.14, 'rgb(250,225,120)');
    x.fillStyle = 'rgb(220,70,70)';
    x.beginPath();
    x.moveTo(-R * 0.12, R * 0.1);
    x.lineTo(-R * 0.18, R * 0.36);
    x.lineTo(-R * 0.04, R * 0.28);
    x.lineTo(0, R * 0.14);
    x.closePath();
    x.fill();
    x.beginPath();
    x.moveTo(R * 0.12, R * 0.1);
    x.lineTo(R * 0.18, R * 0.36);
    x.lineTo(R * 0.04, R * 0.28);
    x.lineTo(0, R * 0.14);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Fidelity', 'Confide', 'Bonafide'];

export const fid: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,22,44)';
  x.fillRect(0, 0, W, H);

  const day = 1 - smooth((tt - 0.2) / 1.6);
  x.fillStyle = 'rgba(120,180,230,' + (0.8 * day).toFixed(3) + ')';
  x.fillRect(0, 0, W, H * 0.6);
  if (day < 0.6) for (let i = 0; i < 8; i++) disc(x, W * rnd(i, 7), H * (0.05 + 0.4 * rnd(i, 8)), Math.max(1, H * 0.008), 'rgba(255,255,255,' + (0.6 - day).toFixed(3) + ')');
  x.fillStyle = 'rgb(170,110,80)';
  x.fillRect(W * 0.55, H * 0.36, W * 0.35, H * 0.5);
  const open = smooth((tt - 2.0) / 0.4);
  x.fillStyle = 'rgb(255,220,140)';
  x.fillRect(W * 0.64, H * 0.5, W * 0.1, H * 0.36);
  x.fillStyle = 'rgb(110,70,50)';
  x.fillRect(W * 0.64, H * 0.5, W * 0.1 * (1 - open), H * 0.36);
  x.fillStyle = 'rgb(80,120,80)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  // the kid steps home
  if (open > 0.3) {
    const kx = lerp(W * 0.69, W * 0.58, smooth((tt - 2.3) / 0.6));
    x.fillStyle = 'rgb(110,170,240)';
    x.fillRect(kx - W * 0.02, H * 0.62, W * 0.04, H * 0.16);
    disc(x, kx, H * 0.57, H * 0.05, 'rgb(240,200,160)');
  }
  // the faithful dog: waiting, then leaping and wagging
  const leap = smooth((tt - 2.5) / 0.4) * (1 - smooth((tt - 3.3) / 0.4));
  const dx = W * 0.45;
  const dy = H * 0.8 - leap * H * 0.1;
  const wag = Math.sin(tt * (tt > 2.5 ? 30 : 4)) * H * 0.03;
  ell(x, dx, dy, H * 0.08, H * 0.05, 'rgb(210,150,90)');
  disc(x, dx + H * 0.08, dy - H * 0.05, H * 0.045, 'rgb(220,160,100)');
  ell(x, dx + H * 0.06, dy - H * 0.08, H * 0.015, H * 0.03, 'rgb(150,100,60)');
  disc(x, dx + H * 0.1, dy - H * 0.055, H * 0.008, 'rgb(30,30,30)');
  line(x, [dx - H * 0.07, dy - H * 0.01, dx - H * 0.12, dy - H * 0.06 + wag], 'rgb(210,150,90)', Math.max(2, H * 0.018));
  // separate heart-coloured dots bubble up
  if (tt > 0.4 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.4) * 0.8 + rnd(i, 1)) % 1;
      const happy = tt > 2.5;
      disc(x, dx + (rnd(i, 2) - 0.5) * W * (happy ? 0.3 : 0.12), dy - H * 0.06 - k * H * 0.3, dot(S), happy ? 'rgba(255,120,150,' + (1 - k).toFixed(3) + ')' : 'rgba(200,210,240,' + (0.7 * (1 - k)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
