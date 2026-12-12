/* Caco (bad / harsh) — a ~7s story scene: a quiet farmyard at dawn; a rooster on the fence, a goose and a little donkey all open their mouths at once and make a terrible racket, jagged zigzag sound lines bouncing everywhere, the barn windows rattle and a sleepy cat on the roof flattens its ears and pulls a blanket over its head while separate feather dots fly; then three pictograms (Cacophony, Cacography, Cacodemon) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    for (let i = 0; i < 3; i++) line(x, [-R * 0.3, -R * 0.14 + i * R * 0.14, -R * 0.15, -R * 0.22 + i * R * 0.14, 0, -R * 0.06 + i * R * 0.14, R * 0.15, -R * 0.22 + i * R * 0.14, R * 0.3, -R * 0.1 + i * R * 0.14], i === 1 ? 'rgb(250,200,90)' : 'rgb(240,110,110)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    line(x, [-R * 0.3, 0, -R * 0.2, -R * 0.2, -R * 0.12, R * 0.18, 0, -R * 0.12, R * 0.06, R * 0.2, R * 0.16, -R * 0.24, R * 0.3, R * 0.06], 'rgb(150,200,250)', Math.max(2, R * 0.06));
  } else {
    disc(x, 0, R * 0.06, R * 0.22, 'rgb(190,130,230)');
    for (const s of [-1, 1]) {
      x.fillStyle = 'rgb(190,130,230)';
      x.beginPath();
      x.moveTo(s * R * 0.08, -R * 0.12);
      x.lineTo(s * R * 0.18, -R * 0.32);
      x.lineTo(s * R * 0.2, -R * 0.08);
      x.closePath();
      x.fill();
      disc(x, s * R * 0.08, R * 0.02, R * 0.04, 'rgb(250,250,250)');
    }
    x.strokeStyle = 'rgb(250,250,250)';
    x.lineWidth = Math.max(1.5, R * 0.04);
    x.beginPath();
    x.arc(0, R * 0.1, R * 0.08, 0.2, Math.PI - 0.2);
    x.stroke();
  }
}

const LABELS = ['Cacophony', 'Cacography', 'Cacodemon'];

export const caco: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(60, 120, smooth((tt - 0.5) / 2.5))) + ',' + Math.round(lerp(50, 110, smooth((tt - 0.5) / 2.5))) + ',' + Math.round(lerp(80, 120, smooth((tt - 0.5) / 2.5))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,130,70)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const g = H * 0.86;
  // barn
  x.fillStyle = 'rgb(180,60,50)';
  x.fillRect(W * 0.62, H * 0.5, H * 0.5, H * 0.36);
  x.beginPath();
  x.moveTo(W * 0.62 - H * 0.04, H * 0.5);
  x.lineTo(W * 0.62 + H * 0.25, H * 0.32);
  x.lineTo(W * 0.62 + H * 0.54, H * 0.5);
  x.closePath();
  x.fill();
  const loud = tt > 1.0 && tt < 3.4;
  const rat = loud ? Math.sin(tt * 40) * H * 0.006 : 0;
  x.fillStyle = 'rgb(250,220,140)';
  x.fillRect(W * 0.62 + H * 0.08 + rat, H * 0.58, H * 0.1, H * 0.1);
  x.fillRect(W * 0.62 + H * 0.32 - rat, H * 0.58, H * 0.1, H * 0.1);
  // fence
  for (let i = 0; i < 5; i++) line(x, [W * (0.05 + i * 0.1), g, W * (0.05 + i * 0.1), g - H * 0.18], 'rgb(200,170,120)', Math.max(2, H * 0.02));
  line(x, [W * 0.05, g - H * 0.14, W * 0.45, g - H * 0.14], 'rgb(200,170,120)', Math.max(2, H * 0.02));
  const open = loud ? 0.5 + 0.5 * Math.abs(Math.sin(tt * 12)) : 0;
  // rooster on fence
  const rx = W * 0.15;
  const ry = g - H * 0.24;
  ell(x, rx, ry, H * 0.05, H * 0.045, 'rgb(240,230,220)');
  disc(x, rx + H * 0.04, ry - H * 0.05, H * 0.025, 'rgb(240,230,220)');
  disc(x, rx + H * 0.04, ry - H * 0.08, H * 0.014, 'rgb(230,60,50)');
  line(x, [rx + H * 0.06, ry - H * 0.05, rx + H * 0.09, ry - H * 0.05 - open * H * 0.02], 'rgb(250,190,60)', Math.max(1.5, H * 0.012));
  line(x, [rx - H * 0.04, ry - H * 0.02, rx - H * 0.08, ry - H * 0.08], 'rgb(60,140,90)', Math.max(2, H * 0.02));
  // goose
  const gx = W * 0.3;
  ell(x, gx, g - H * 0.05, H * 0.06, H * 0.04, 'rgb(245,245,245)');
  line(x, [gx + H * 0.04, g - H * 0.06, gx + H * 0.06, g - H * 0.14], 'rgb(245,245,245)', Math.max(3, H * 0.025));
  line(x, [gx + H * 0.06, g - H * 0.14, gx + H * 0.1, g - H * 0.14 - open * H * 0.02], 'rgb(250,150,50)', Math.max(2, H * 0.015));
  // little donkey
  const dx = W * 0.46;
  ell(x, dx, g - H * 0.1, H * 0.09, H * 0.055, 'rgb(150,140,140)');
  for (const lx of [-0.06, 0.06]) line(x, [dx + H * lx, g - H * 0.06, dx + H * lx, g], 'rgb(150,140,140)', Math.max(2, H * 0.02));
  ell(x, dx + H * 0.1, g - H * 0.17, H * 0.03, H * 0.045, 'rgb(150,140,140)');
  ell(x, dx + H * 0.08, g - H * 0.24, H * 0.01, H * 0.035, 'rgb(150,140,140)');
  ell(x, dx + H * 0.11, g - H * 0.135 + open * H * 0.01, H * 0.02, H * 0.01 + open * H * 0.01, 'rgb(90,60,60)');
  // jagged sound lines
  if (loud) {
    for (let i = 0; i < 3; i++) {
      const ox = [rx + H * 0.1, gx + H * 0.11, dx + H * 0.14][i] ?? rx;
      const oy = [ry - H * 0.06, g - H * 0.15, g - H * 0.15][i] ?? ry;
      const k = (tt * 2 + i * 0.3) % 1;
      line(x, [ox + k * H * 0.05, oy - H * 0.05, ox + k * H * 0.08, oy - H * 0.1, ox + k * H * 0.12, oy - H * 0.06, ox + k * H * 0.15, oy - H * 0.12], 'rgba(250,220,90,' + (1 - k).toFixed(3) + ')', Math.max(1.5, H * 0.014));
    }
  }
  // sleepy cat on the roof pulls a blanket over its head
  const cxr = W * 0.62 + H * 0.25;
  const cyr = H * 0.29;
  ell(x, cxr, cyr, H * 0.06, H * 0.035, 'rgb(90,90,100)');
  disc(x, cxr + H * 0.05, cyr - H * 0.02, H * 0.025, 'rgb(90,90,100)');
  const cover = smooth((tt - 1.4) / 0.4) * (1 - smooth((tt - 3.6) / 0.4));
  if (cover > 0) ell(x, cxr + H * 0.02, cyr - H * 0.01, H * 0.07 * cover, H * 0.04 * cover, 'rgb(120,170,230)');
  // feather dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.35 + rnd(i, 1)) % 1;
    const vis = loud ? 0.9 * (1 - k) : 0.25 * (1 - k);
    disc(x, W * (0.08 + 0.45 * rnd(i, 2)) + Math.sin(k * 7 + i) * W * 0.03, H * (0.85 - 0.45 * k), dot(S), 'rgba(250,245,235,' + vis.toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
