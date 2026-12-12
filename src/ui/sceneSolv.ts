/* Solv (loosen / free) — a ~7s story scene: a white cube drops from above into a dark cup of tea with a splash; a spoon stirs, and the cube crumbles and loosens into separate swirling grains that fade away until the tea is clear and steaming; then three pictograms (Solve, Dissolve, Absolve) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, -R * 0.08, R * 0.22, 'rgb(250,220,90)');
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(-R * 0.1, R * 0.12, R * 0.2, R * 0.16);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,200,250)';
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.14);
    x.lineTo(R * 0.3, -R * 0.14);
    x.lineTo(R * 0.22, R * 0.28);
    x.lineTo(-R * 0.22, R * 0.28);
    x.closePath();
    x.fill();
    for (let i = 0; i < 5; i++) disc(x, -R * 0.16 + i * R * 0.08, -R * 0.26 - (i % 2) * R * 0.06, R * 0.035, 'rgb(250,250,250)');
  } else {
    x.strokeStyle = 'rgb(200,200,210)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.beginPath();
    x.ellipse(-R * 0.18, R * 0.06, R * 0.12, R * 0.18, 0, 0, TAU);
    x.stroke();
    x.beginPath();
    x.ellipse(R * 0.18, -R * 0.06, R * 0.12, R * 0.18, 0, 0, TAU);
    x.stroke();
    line(x, [-R * 0.02, -R * 0.3, -R * 0.02, -R * 0.2], 'rgb(250,200,90)', Math.max(1.5, R * 0.05));
    line(x, [R * 0.02, R * 0.3, R * 0.02, R * 0.2], 'rgb(250,200,90)', Math.max(1.5, R * 0.05));
  }
}

const LABELS = ['Solve', 'Dissolve', 'Absolve'];

export const solv: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 40, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(22, 34, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(40, 60, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  const cx = W * 0.5;
  const rim = H * 0.56;
  const cw = W * 0.14;
  // cup body and handle
  x.fillStyle = 'rgb(240,235,225)';
  x.beginPath();
  x.moveTo(cx - cw, rim);
  x.lineTo(cx + cw, rim);
  x.lineTo(cx + cw * 0.8, H * 0.92);
  x.lineTo(cx - cw * 0.8, H * 0.92);
  x.closePath();
  x.fill();
  x.strokeStyle = 'rgb(240,235,225)';
  x.lineWidth = Math.max(3, H * 0.04);
  x.beginPath();
  x.arc(cx + cw * 1.05, H * 0.72, H * 0.08, -Math.PI / 2, Math.PI / 2);
  x.stroke();
  ell(x, cx, rim, cw, H * 0.05, 'rgb(170,100,50)');
  // cube falls in, then shrinks away
  const fall = smooth((tt - 0.3) / 0.7);
  const melt = smooth((tt - 1.4) / 2.0);
  const cs = H * 0.12 * (1 - melt);
  if (cs > 0.5) {
    const cy = lerp(H * 0.38, rim + H * 0.01, fall);
    x.fillStyle = 'rgb(250,250,250)';
    x.fillRect(cx - cs / 2 + Math.sin(tt * 3) * W * 0.02 * melt, cy - cs, cs, cs);
  }
  // spoon stirring
  if (tt > 1.2 && tt < 4.2) {
    const a = tt * 4;
    line(x, [cx + Math.cos(a) * cw * 0.5, rim + Math.sin(a) * H * 0.02, cx + W * 0.1 + Math.cos(a) * W * 0.02, H * 0.4], 'rgb(190,195,210)', Math.max(2, H * 0.025));
  }
  // splash, then separate swirling grains loosening out of the cube
  if (tt > 0.9 && tt < 1.6) {
    for (let i = 0; i < 10; i++) {
      const k = (tt - 0.9) / 0.7;
      const a = -Math.PI * (0.15 + 0.7 * rnd(i, 4));
      disc(x, cx + Math.cos(a) * W * 0.1 * k, rim + Math.sin(a) * H * 0.2 * k + k * k * H * 0.15, dot(S), 'rgba(200,140,90,' + (1 - k).toFixed(3) + ')');
    }
  }
  if (tt > 1.4 && tt < 4.4) {
    for (let i = 0; i < 18; i++) {
      const a = tt * 3 + (i / 18) * TAU + rnd(i, 1);
      const r = lerp(0.05, 0.9, melt) * (0.4 + 0.6 * rnd(i, 2));
      disc(x, cx + Math.cos(a) * cw * r, rim + Math.sin(a) * H * 0.04 * r - H * 0.01, dot(S), 'rgba(255,255,255,' + (1 - melt * 0.8).toFixed(3) + ')');
    }
  }
  // steam rising once clear
  const st = smooth((tt - 3.4) / 0.8);
  if (st > 0) for (let s = -1; s <= 1; s++) {
    const pts: number[] = [];
    for (let i = 0; i <= 8; i++) pts.push(cx + s * W * 0.05 + Math.sin(i * 0.9 + tt * 3 + s) * W * 0.012, rim - H * 0.04 - i * H * 0.015);
    x.globalAlpha = st * 0.6;
    line(x, pts, 'rgb(220,225,240)', Math.max(1.5, H * 0.015));
    x.globalAlpha = 1;
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
