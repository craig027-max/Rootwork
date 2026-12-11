/* Form (shape) — a ~7s story scene: a loose cloud of separate grains drifts in the dark,
   then the grains swirl and click into a circle, then a square, then a star, each shape
   flashing as it locks, then three pictograms (transform, reform, formula) snap together.
   No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const N = 30;

/** Point i of n on a unit outline: 0 circle, 1 square, 2 star. */
function outline(kind: number, i: number, n: number): [number, number] {
  const u = i / n;
  if (kind === 0) return [Math.cos(u * TAU - Math.PI / 2), Math.sin(u * TAU - Math.PI / 2)];
  if (kind === 1) {
    const side = Math.floor(u * 4);
    const f = u * 4 - side;
    const c: [number, number][] = [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]];
    const a = c[side] ?? [0, 0];
    const b = c[(side + 1) % 4] ?? [0, 0];
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  }
  const seg = Math.floor(u * 10);
  const f = u * 10 - seg;
  const pt = (k: number): [number, number] => {
    const r = k % 2 === 0 ? 1 : 0.45;
    const a = (k / 10) * TAU - Math.PI / 2;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const a = pt(seg);
  const b = pt(seg + 1);
  return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // transform: a square, an arrow, a circle
    x.fillStyle = 'rgb(120,230,210)';
    x.fillRect(-R * 0.68, -R * 0.2, R * 0.38, R * 0.38);
    disc(x, R * 0.48, 0, R * 0.2, 'rgb(255,200,90)');
    x.strokeStyle = 'rgb(230,236,250)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(-R * 0.2, 0);
    x.lineTo(R * 0.18, 0);
    x.moveTo(R * 0.06, -R * 0.12);
    x.lineTo(R * 0.18, 0);
    x.lineTo(R * 0.06, R * 0.12);
    x.stroke();
  } else if (kind === 1) {
    // reform: a loop of two chasing arrows
    x.strokeStyle = 'rgb(120,230,210)';
    x.lineWidth = R * 0.12;
    x.beginPath();
    x.arc(0, 0, R * 0.42, 0.3, Math.PI - 0.3);
    x.stroke();
    x.beginPath();
    x.arc(0, 0, R * 0.42, Math.PI + 0.3, TAU - 0.3);
    x.stroke();
    x.fillStyle = 'rgb(120,230,210)';
    for (const s of [1, -1]) {
      x.beginPath();
      x.moveTo(s * R * 0.42 - R * 0.14, -s * R * 0.12);
      x.lineTo(s * R * 0.42 + R * 0.14, -s * R * 0.12);
      x.lineTo(s * R * 0.42, s * R * 0.08);
      x.fill();
    }
  } else {
    // formula: a flask
    x.fillStyle = 'rgb(200,210,230)';
    x.fillRect(-R * 0.12, -R * 0.6, R * 0.24, R * 0.4);
    x.fillStyle = 'rgb(170,120,255)';
    x.beginPath();
    x.moveTo(-R * 0.12, -R * 0.2);
    x.lineTo(R * 0.12, -R * 0.2);
    x.lineTo(R * 0.5, R * 0.55);
    x.lineTo(-R * 0.5, R * 0.55);
    x.closePath();
    x.fill();
    disc(x, -R * 0.1, R * 0.25, R * 0.07, 'rgb(255,255,255)');
    disc(x, R * 0.12, R * 0.1, R * 0.05, 'rgb(255,255,255)');
  }
}

const LABELS = ['Transform', 'Reform', 'Formula'];
const LOCKS = [1.3, 2.3, 3.3];

export const form: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '45,212,191';
  x.fillStyle = 'rgb(8,16,18)';
  x.fillRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.63;
  const R = H * 0.28;
  for (let i = 0; i < N; i++) {
    // loose drifting position
    const lx = cx + (rnd(i, 1) - 0.5) * W * 0.7 + Math.sin(tt * 1.3 + i) * 6 * S;
    const ly = cy + (rnd(i, 2) - 0.5) * H * 0.6 + Math.cos(tt * 1.1 + i) * 4 * S;
    let px = lx;
    let py = ly;
    for (let k = 0; k < 3; k++) {
      const into = smooth((tt - (LOCKS[k] ?? 0) + 0.5) / 0.5);
      if (into <= 0) break;
      const [ox, oy] = outline(k, i, N);
      // swirl on the way in
      const sw = (1 - into) * 0.8;
      const tx = cx + (ox * Math.cos(sw) - oy * Math.sin(sw)) * R;
      const ty = cy + (ox * Math.sin(sw) + oy * Math.cos(sw)) * R;
      px = lerp(px, tx, into);
      py = lerp(py, ty, into);
    }
    disc(x, px, py, Math.min(3, Math.max(2.4, 2.2 * S)), 'rgb(' + col + ')');
  }
  for (const lk of LOCKS) {
    const f = tt - lk;
    if (f > 0 && f < 0.5) glow(x, cx, cy, R * 1.5, col, 0.4 * (1 - f / 0.5));
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.26, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
