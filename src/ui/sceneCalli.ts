/* Calli (beauty) — a ~7s story scene: a quiet snowy night where a small red fox sits on a hill under a plain dark sky; faint green light stirs, then shimmering curtains of green, pink and violet sweep slowly across the sky above a frozen pond that mirrors them, the fox tilts its head back in wonder and its tail swishes while separate star dots twinkle; then three pictograms (Calligraphy, Calliope, Callisthenics) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.strokeStyle = 'rgb(200,180,250)';
    x.lineWidth = Math.max(2, R * 0.06);
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.2);
    x.bezierCurveTo(-R * 0.1, -R * 0.3, R * 0.05, R * 0.3, R * 0.3, -R * 0.2);
    x.stroke();
    x.fillStyle = 'rgb(90,90,110)';
    x.beginPath();
    x.moveTo(R * 0.3, -R * 0.2);
    x.lineTo(R * 0.22, -R * 0.32);
    x.lineTo(R * 0.36, -R * 0.3);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    for (let i = 0; i < 5; i++) {
      const h = R * (0.2 + 0.08 * (2 - Math.abs(i - 2)));
      x.fillStyle = 'rgb(240,200,110)';
      x.fillRect(-R * 0.28 + i * R * 0.12, R * 0.26 - h * 2, R * 0.08, h * 2);
    }
  } else {
    disc(x, 0, -R * 0.2, R * 0.08, 'rgb(250,200,160)');
    line(x, [0, -R * 0.1, 0, R * 0.1], 'rgb(250,200,160)', Math.max(2, R * 0.07));
    line(x, [-R * 0.22, -R * 0.24, 0, -R * 0.06, R * 0.22, -R * 0.24], 'rgb(250,200,160)', Math.max(2, R * 0.06));
    line(x, [-R * 0.18, R * 0.3, 0, R * 0.1, R * 0.18, R * 0.3], 'rgb(250,200,160)', Math.max(2, R * 0.06));
  }
}

const LABELS = ['Calligraphy', 'Calliope', 'Callisthenics'];

export const calli: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(12, 14, smooth((tt - 1) / 2))) + ',' + Math.round(lerp(16, 24, smooth((tt - 1) / 2))) + ',' + Math.round(lerp(34, 46, smooth((tt - 1) / 2))) + ')';
  x.fillRect(0, 0, W, H);
  const inten = smooth((tt - 0.8) / 2.4);
  const cols = ['80,230,150', '240,120,190', '170,130,250'];
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i <= 36; i++) {
      const px = (i / 36) * W;
      const wave = Math.sin(i * 0.35 + tt * (0.9 + r * 0.3) + r * 2) * H * 0.05;
      const top = H * (0.4 + r * 0.06) + wave;
      const len = H * (0.16 + 0.05 * Math.sin(i * 0.2 + tt * 0.7 + r));
      const a = (0.1 + 0.3 * Math.abs(Math.sin(i * 0.25 + tt * 0.8 + r))) * inten;
      line(x, [px, top, px, top + len], 'rgba(' + (cols[r] ?? '80,230,150') + ',' + a.toFixed(3) + ')', Math.max(3, W / 30));
    }
  }
  x.fillStyle = 'rgb(205,220,240)';
  x.beginPath();
  x.arc(W * 0.5, H * 1.5, H * 0.75, Math.PI, 0);
  x.fill();
  ell(x, W * 0.28, H * 0.9, W * 0.16, H * 0.05, 'rgb(' + Math.round(lerp(90, 120, inten)) + ',' + Math.round(lerp(120, 200, inten)) + ',' + Math.round(lerp(150, 190, inten)) + ')');
  const fx = W * 0.7;
  const fy = H * 0.84;
  const tilt = smooth((tt - 2.0) / 0.8);
  const swish = Math.sin(tt * 3) * H * 0.03;
  const fc = 'rgb(225,115,50)';
  line(x, [fx - H * 0.05, fy, fx - H * 0.16, fy - H * 0.02 + swish, fx - H * 0.2, fy - H * 0.1 + swish], fc, Math.max(4, H * 0.05));
  disc(x, fx - H * 0.2, fy - H * 0.1 + swish, H * 0.022, 'rgb(250,250,250)');
  ell(x, fx, fy - H * 0.03, H * 0.07, H * 0.06, fc);
  const hx = fx + H * 0.06;
  const hy = fy - H * 0.12 - tilt * H * 0.01;
  x.save();
  x.translate(hx, hy);
  x.rotate(-tilt * 0.5);
  disc(x, 0, 0, H * 0.045, fc);
  x.fillStyle = fc;
  for (const s of [-1, 1]) {
    x.beginPath();
    x.moveTo(s * H * 0.01, -H * 0.03);
    x.lineTo(s * H * 0.045, -H * 0.1);
    x.lineTo(s * H * 0.05, -H * 0.02);
    x.closePath();
    x.fill();
  }
  x.fillStyle = 'rgb(245,235,225)';
  x.beginPath();
  x.moveTo(H * 0.03, H * 0.005);
  x.lineTo(H * 0.075, H * 0.02);
  x.lineTo(H * 0.03, H * 0.04);
  x.closePath();
  x.fill();
  disc(x, H * 0.02, -H * 0.01, Math.max(1, H * 0.009), 'rgb(20,20,20)');
  x.restore();
  for (let i = 0; i < 18; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 3 + i * 2.1);
    disc(x, W * (0.03 + 0.94 * rnd(i, 1)), H * (0.36 + 0.34 * rnd(i, 2)), dot(S), 'rgba(235,240,255,' + (tw * 0.85).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
