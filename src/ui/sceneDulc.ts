/* Dulc (sweet) — a ~7s story scene: a closed wooden box sits on a dark shelf; its lid creaks open, a tiny dancer rises and twirls on top while a little comb plays and separate glowing note-dots float up in a gentle swirl, warming the room; then three pictograms (Dulcet, Dulcimer, Dulcify) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,200,90)';
    x.beginPath();
    x.ellipse(-R * 0.08, R * 0.18, R * 0.12, R * 0.09, -0.4, 0, TAU);
    x.fill();
    line(x, [R * 0.03, R * 0.16, R * 0.03, -R * 0.28, R * 0.24, -R * 0.16], 'rgb(250,200,90)', Math.max(2, R * 0.07));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,140,90)';
    x.beginPath();
    x.moveTo(-R * 0.34, R * 0.2);
    x.lineTo(R * 0.34, R * 0.2);
    x.lineTo(R * 0.2, -R * 0.2);
    x.lineTo(-R * 0.2, -R * 0.2);
    x.closePath();
    x.fill();
    for (let i = 0; i < 4; i++) line(x, [-R * 0.26 + i * R * 0.02, R * 0.12 - i * R * 0.09, R * 0.26 - i * R * 0.02, R * 0.12 - i * R * 0.09], 'rgb(250,240,220)', Math.max(1, R * 0.03));
  } else {
    x.fillStyle = 'rgb(250,250,250)';
    x.fillRect(-R * 0.32, -R * 0.06, R * 0.2, R * 0.2);
    line(x, [-R * 0.06, R * 0.04, R * 0.04, R * 0.04], 'rgb(220,220,230)', Math.max(1.5, R * 0.05));
    x.fillStyle = 'rgb(250,130,160)';
    x.beginPath();
    x.moveTo(R * 0.2, R * 0.2);
    x.bezierCurveTo(-R * 0.02, R * 0.04, R * 0.08, -R * 0.14, R * 0.2, -R * 0.02);
    x.bezierCurveTo(R * 0.32, -R * 0.14, R * 0.42, R * 0.04, R * 0.2, R * 0.2);
    x.fill();
  }
}

const LABELS = ['Dulcet', 'Dulcimer', 'Dulcify'];

export const dulc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 50, smooth((tt - 0.8) / 2))) + ',' + Math.round(lerp(18, 34, smooth((tt - 0.8) / 2))) + ',' + Math.round(lerp(34, 50, smooth((tt - 0.8) / 2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,60,45)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const bx = W * 0.5;
  const top = H * 0.7;
  const bw = W * 0.13;
  // box body
  x.fillStyle = 'rgb(150,90,60)';
  x.fillRect(bx - bw, top, bw * 2, H * 0.16);
  x.fillStyle = 'rgb(220,180,90)';
  x.fillRect(bx - W * 0.012, top + H * 0.05, W * 0.024, H * 0.04);
  // lid hinged at the back, opening
  const open = smooth((tt - 0.6) / 0.8);
  x.save();
  x.translate(bx - bw, top);
  x.rotate(-open * 1.6);
  x.fillStyle = 'rgb(170,105,70)';
  x.fillRect(0, -H * 0.05, bw * 2, H * 0.05);
  x.restore();
  // dancer rises and twirls
  const rise = smooth((tt - 1.2) / 0.6);
  if (rise > 0) {
    const dy = top - H * 0.02 - rise * H * 0.06;
    const sp = Math.cos(tt * 6);
    x.fillStyle = 'rgb(250,170,200)';
    x.beginPath();
    x.moveTo(bx - W * 0.035 * Math.abs(sp) - W * 0.008, dy);
    x.lineTo(bx + W * 0.035 * Math.abs(sp) + W * 0.008, dy);
    x.lineTo(bx, dy - H * 0.07);
    x.closePath();
    x.fill();
    line(x, [bx, dy, bx, dy + H * 0.04], 'rgb(250,220,200)', Math.max(1.5, H * 0.015));
    line(x, [bx, dy - H * 0.06, bx, dy - H * 0.12], 'rgb(250,170,200)', Math.max(2, H * 0.02));
    line(x, [bx - W * 0.03 * sp, dy - H * 0.15, bx, dy - H * 0.1, bx + W * 0.03 * sp, dy - H * 0.15], 'rgb(250,220,200)', Math.max(1.5, H * 0.012));
    disc(x, bx, dy - H * 0.15, H * 0.025, 'rgb(250,220,200)');
  }
  // glowing note-dots float up in a swirl
  if (tt > 1.0 && tt < 4.6) {
    const cols = ['rgb(255,220,120)', 'rgb(250,160,200)', 'rgb(170,210,255)'];
    for (let i = 0; i < 18; i++) {
      const k = ((tt - 1.0) * 0.45 + rnd(i, 1)) % 1;
      const a = k * 7 + i;
      disc(x, bx + Math.cos(a) * W * (0.08 + 0.25 * k) * (rnd(i, 2) > 0.5 ? 1 : -1), top - k * H * 0.32, dot(S), cols[i % 3] ?? 'rgb(255,220,120)');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
