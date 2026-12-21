/* Tac (silent) — a ~7s story scene: in a jungle tree, noisy monkeys swing, bounce and chatter, sending out zig-zag noise lines; in the middle a sloth hangs upside down and says nothing at all, just blinks slowly; the monkeys swing away and the sloth, still silent, gives a tiny smile as separate leaf dots drift; then three pictograms (Tacit, Taciturn, Reticent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, -R * 0.14, 0, R * 0.14, 'rgb(140,200,250)');
    disc(x, R * 0.14, 0, R * 0.14, 'rgb(250,200,90)');
    line(x, [-R * 0.04, R * 0.22, R * 0.04, R * 0.22], 'rgb(220,220,230)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.28, 'rgb(200,170,140)');
    line(x, [-R * 0.12, R * 0.1, R * 0.12, R * 0.1], 'rgb(60,40,30)', Math.max(2, R * 0.06));
    line(x, [-R * 0.14, -R * 0.06, -R * 0.04, -R * 0.06], 'rgb(60,40,30)', Math.max(1.5, R * 0.05));
    line(x, [R * 0.04, -R * 0.06, R * 0.14, -R * 0.06], 'rgb(60,40,30)', Math.max(1.5, R * 0.05));
  } else {
    disc(x, -R * 0.06, R * 0.04, R * 0.2, 'rgb(250,210,170)');
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(R * 0.06, -R * 0.3, R * 0.06, R * 0.62);
  }
}

const LABELS = ['Tacit', 'Taciturn', 'Reticent'];

export const tac: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(16, 26, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(30, 46, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(24, 36, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  // branch
  line(x, [0, H * 0.48, W, H * 0.46], 'rgb(100,70,50)', Math.max(4, H * 0.05));
  for (let i = 0; i < 8; i++) ell(x, W * (0.06 + i * 0.13), H * 0.44, W * 0.035, H * 0.03, 'rgb(60,130,60)');
  // sloth hanging in the middle
  const sx = W * 0.5;
  const sway = Math.sin(tt * 0.8) * 0.04;
  x.save();
  x.translate(sx, H * 0.48);
  x.rotate(sway);
  for (const s of [-1, 1]) line(x, [s * W * 0.02, 0, s * W * 0.035, H * 0.14], 'rgb(150,120,90)', Math.max(3, H * 0.035));
  ell(x, 0, H * 0.2, W * 0.05, H * 0.11, 'rgb(160,130,100)');
  disc(x, 0, H * 0.33, H * 0.07, 'rgb(170,140,110)');
  ell(x, 0, H * 0.335, W * 0.03, H * 0.045, 'rgb(220,200,170)');
  const blink = (tt % 2.4) > 2.2 ? 0.2 : 1;
  for (const s of [-1, 1]) {
    ell(x, s * W * 0.012, H * 0.325, W * 0.009, H * 0.016, 'rgb(90,60,40)');
    ell(x, s * W * 0.012, H * 0.325, W * 0.004, H * 0.008 * blink, 'rgb(20,20,30)');
  }
  const smile = smooth((tt - 3.4) / 0.6);
  x.strokeStyle = 'rgb(60,40,30)';
  x.lineWidth = Math.max(1, H * 0.01);
  x.beginPath();
  x.arc(0, H * 0.355, H * 0.012 + smile * H * 0.008, 0.2, Math.PI - 0.2);
  x.stroke();
  x.restore();
  // monkeys bounce and chatter, then swing away
  const away = smooth((tt - 2.8) / 1.0);
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? -1 : 1;
    const mx = W * (0.5 + side * 0.25) + side * away * W * 0.4;
    const bounce = Math.abs(Math.sin(tt * 6 + i)) * H * 0.06;
    const my = H * 0.62 - bounce;
    line(x, [mx, my - H * 0.06, mx + side * W * 0.02, H * 0.48], 'rgb(150,100,60)', Math.max(2, H * 0.025));
    ell(x, mx, my, W * 0.03, H * 0.07, 'rgb(150,100,60)');
    disc(x, mx, my + H * 0.1, H * 0.05, 'rgb(150,100,60)');
    ell(x, mx, my + H * 0.11, W * 0.018, H * 0.03, 'rgb(230,200,160)');
    x.fillStyle = 'rgb(60,30,30)';
    x.beginPath();
    x.ellipse(mx, my + H * 0.125, W * 0.008, H * 0.012 * (1 + Math.abs(Math.sin(tt * 14))), 0, 0, TAU);
    x.fill();
    if (away < 0.8) {
      for (let k = 0; k < 2; k++) {
        const ox = mx - side * W * (0.05 + k * 0.03);
        const oy = my + H * 0.08 - k * H * 0.05;
        line(x, [ox, oy, ox - side * W * 0.012, oy - H * 0.03, ox, oy - H * 0.06, ox - side * W * 0.012, oy - H * 0.09], 'rgba(250,220,120,' + (1 - away).toFixed(3) + ')', Math.max(1.5, H * 0.012));
      }
    }
  }
  // drifting leaf dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.3 + rnd(i, 1)) % 1;
    disc(x, W * (0.03 + 0.94 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02, H * 0.5 + k * H * 0.48, dot(S), 'rgba(120,200,110,' + (0.4 + 0.5 * rnd(i, 3)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
