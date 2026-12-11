/* Tect (cover) — a ~7s story scene: rain starts to fall in the dark on a small yellow chick, then
   a big leaf swings over it like a roof, and the separate drops bounce off the leaf while the
   chick stays dry and fluffs up; then three pictograms (protect, detect, detective) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(120,170,240)';
    x.beginPath();
    x.moveTo(0, -R * 0.55);
    x.lineTo(R * 0.45, -R * 0.35);
    x.quadraticCurveTo(R * 0.45, R * 0.3, 0, R * 0.55);
    x.quadraticCurveTo(-R * 0.45, R * 0.3, -R * 0.45, -R * 0.35);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(250,250,255)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(-R * 0.15, 0);
    x.lineTo(-R * 0.02, R * 0.13);
    x.lineTo(R * 0.2, -R * 0.15);
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(220,220,235)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.arc(-R * 0.1, -R * 0.1, R * 0.3, 0, TAU);
    x.moveTo(R * 0.12, R * 0.12);
    x.lineTo(R * 0.45, R * 0.45);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(180,140,90)';
    x.beginPath();
    x.ellipse(0, R * 0.1, R * 0.55, R * 0.12, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.arc(0, R * 0.05, R * 0.32, Math.PI, 0);
    x.fill();
    x.fillStyle = 'rgb(120,90,60)';
    x.fillRect(-R * 0.32, -R * 0.02, R * 0.64, R * 0.07);
  }
}

const LABELS = ['Protect', 'Detect', 'Detective'];

export const tect: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,14,22)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const cx = W * 0.45;
  const cs = H * 0.22;
  x.fillStyle = 'rgb(30,50,35)';
  x.fillRect(0, gy, W, H - gy);
  // chick
  const fluff = smooth((tt - 2.6) / 0.5);
  disc(x, cx, gy - cs * 0.6, cs * (0.55 + 0.08 * fluff), 'rgb(255,220,80)');
  disc(x, cx + cs * 0.3, gy - cs * 1.15, cs * 0.35, 'rgb(255,220,80)');
  disc(x, cx + cs * 0.42, gy - cs * 1.2, cs * 0.06, 'rgb(20,20,30)');
  x.fillStyle = 'rgb(250,140,40)';
  x.beginPath();
  x.moveTo(cx + cs * 0.62, gy - cs * 1.18);
  x.lineTo(cx + cs * 0.82, gy - cs * 1.1);
  x.lineTo(cx + cs * 0.62, gy - cs * 1.02);
  x.fill();
  // the leaf swings over
  const cov = smooth((tt - 1.3) / 0.7);
  const lx = cx;
  const ly = gy - cs * 2.2;
  const lw = H * 0.4;
  if (cov > 0.01) {
    x.save();
    x.translate(lx, ly);
    x.rotate(lerp(-1.4, 0, cov));
    x.fillStyle = 'rgb(90,180,90)';
    x.beginPath();
    x.ellipse(0, 0, lw, lw * 0.28, 0, Math.PI, 0);
    x.quadraticCurveTo(0, lw * 0.12, -lw, 0);
    x.fill();
    x.strokeStyle = 'rgb(60,130,60)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(-lw, 0);
    x.lineTo(lw, 0);
    x.stroke();
    x.restore();
    x.strokeStyle = 'rgb(70,120,60)';
    x.lineWidth = Math.max(2, H * 0.02);
    x.beginPath();
    x.moveTo(lx + lw * 0.1 * cov, ly);
    x.lineTo(lx - lw * 0.9, gy);
    x.stroke();
  }
  // rain: separate drops; under the leaf they bounce off its top instead
  const rain = 1 - smooth((tt - 3.9) / 0.5);
  for (let i = 0; i < 24; i++) {
    const sp = 1.3 + rnd(i, 1) * 0.5;
    const u = (tt * sp + rnd(i, 2)) % 1;
    const px = rnd(i, 3) * W;
    let py = u * gy;
    const under = Math.abs(px - lx) < lw * cov;
    if (under && py > ly - lw * 0.2) {
      const b = (py - (ly - lw * 0.2)) / H;
      py = ly - lw * 0.2 - Math.sin(Math.min(1, b * 4) * Math.PI) * H * 0.08;
      if (b > 0.25) continue;
    }
    disc(x, px, py, dot(S), 'rgba(150,200,250,' + (0.85 * rain).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
