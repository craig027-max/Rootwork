/* Acer (sharp / bitter) — a ~7s story scene: a round cheerful face holds up a bright yellow citrus wedge in the dark; it takes one lick, then the whole face puckers, turns a little green, the eyes squeeze shut, it shudders with wobble lines and separate juice droplets spray out; then three pictograms (Acerbic, Acrid, Exacerbate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,120,110)';
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const r = i % 2 === 0 ? R * 0.32 : R * 0.2;
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) line(x, [-R * 0.18 + i * R * 0.18, R * 0.28, -R * 0.24 + i * R * 0.18, R * 0.08, -R * 0.14 + i * R * 0.18, -R * 0.1, -R * 0.2 + i * R * 0.18, -R * 0.28], 'rgb(170,170,160)', Math.max(2, R * 0.07));
  } else {
    disc(x, -R * 0.16, R * 0.16, R * 0.1, 'rgb(250,150,70)');
    disc(x, R * 0.14, R * 0.04, R * 0.2, 'rgb(250,110,60)');
    line(x, [-R * 0.3, -R * 0.1, -R * 0.1, -R * 0.3, R * 0.0, -R * 0.2], 'rgb(250,220,120)', Math.max(2, R * 0.06));
  }
}

const LABELS = ['Acerbic', 'Acrid', 'Exacerbate'];

export const acer: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(30, 34, smooth((tt - 1.2) / 1.2))) + ',' + Math.round(lerp(26, 44, smooth((tt - 1.2) / 1.2))) + ',' + Math.round(lerp(40, 36, smooth((tt - 1.2) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  const sour = smooth((tt - 1.3) / 0.4) * (1 - smooth((tt - 4.2) / 1.2) * 0.6);
  const shud = sour > 0.5 && tt < 3.6 ? Math.sin(tt * 40) * H * 0.012 : 0;
  const fx = W * 0.42 + shud;
  const fy = H * 0.64;
  const fr = H * 0.22;
  const lick = tt > 0.8 && tt < 1.3 ? Math.sin(((tt - 0.8) / 0.5) * Math.PI) : 0;
  disc(x, fx, fy, fr, 'rgb(' + Math.round(lerp(250, 200, sour)) + ',' + Math.round(lerp(200, 220, sour)) + ',' + Math.round(lerp(120, 110, sour)) + ')');
  // eyes: open dots then squeezed chevrons
  for (const s of [-1, 1]) {
    if (sour < 0.5) disc(x, fx + s * fr * 0.35, fy - fr * 0.2, fr * 0.09, 'rgb(40,30,30)');
    else line(x, [fx + s * fr * 0.5, fy - fr * 0.32, fx + s * fr * 0.25, fy - fr * 0.2, fx + s * fr * 0.5, fy - fr * 0.08], 'rgb(40,30,30)', Math.max(2, H * 0.02));
  }
  // mouth: smile then tiny pucker
  if (sour < 0.5) {
    x.strokeStyle = 'rgb(120,50,50)';
    x.lineWidth = Math.max(2, H * 0.02);
    x.beginPath();
    x.arc(fx, fy + fr * 0.1, fr * 0.4, 0.2 * Math.PI, 0.8 * Math.PI);
    x.stroke();
    if (lick > 0) ell(x, fx + fr * 0.25, fy + fr * 0.5, fr * 0.12, fr * 0.18 * lick, 'rgb(240,110,130)');
  } else disc(x, fx, fy + fr * 0.4, fr * 0.1, 'rgb(120,50,50)');
  // citrus wedge held up to the right
  const lx = fx + fr * (1.5 - 0.7 * lick);
  const ly = fy + fr * 0.2;
  x.fillStyle = 'rgb(250,220,60)';
  x.beginPath();
  x.arc(lx, ly, fr * 0.55, Math.PI, 0);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(255,245,170)';
  x.beginPath();
  x.arc(lx, ly, fr * 0.42, Math.PI, 0);
  x.closePath();
  x.fill();
  for (let i = 1; i < 4; i++) line(x, [lx, ly, lx + Math.cos(Math.PI + (i * Math.PI) / 4) * fr * 0.42, ly + Math.sin(Math.PI + (i * Math.PI) / 4) * fr * 0.42], 'rgb(250,220,60)', Math.max(1.5, H * 0.012));
  // shudder lines
  if (sour > 0.5 && tt < 3.8) for (const s of [-1, 1]) line(x, [fx + s * fr * 1.15, fy - fr * 0.4, fx + s * fr * 1.3, fy - fr * 0.1, fx + s * fr * 1.15, fy + fr * 0.2], 'rgba(230,230,200,0.8)', Math.max(1.5, H * 0.015));
  // juice droplets, separate dots
  for (let i = 0; i < 16; i++) {
    const k = ((tt - 1.0) * 0.7 + rnd(i, 1)) % 1;
    const a = Math.PI * (1.1 + 0.8 * rnd(i, 2));
    disc(x, lx + Math.cos(a) * k * W * 0.2, ly + Math.sin(a) * k * H * 0.4 + k * k * H * 0.2, dot(S), 'rgba(250,240,120,' + ((1 - k) * (0.25 + 0.75 * sour)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
