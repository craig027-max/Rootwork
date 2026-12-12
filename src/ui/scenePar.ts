/* Par (equal / match) — a ~7s story scene: on a moonlit clothesline one striped sock hangs alone, flapping in the wind beside an empty peg; a gust carries in a sock from far away, it tumbles onto the empty peg, and the two hang side by side, a perfect matching pair, as separate leaf dots blow past; then three pictograms (Parity, Disparate, Compare) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.26, -R * 0.14, R * 0.52, R * 0.08);
    x.fillRect(-R * 0.26, R * 0.06, R * 0.52, R * 0.08);
  } else if (kind === 1) {
    disc(x, -R * 0.16, R * 0.08, R * 0.08, 'rgb(240,130,110)');
    x.fillStyle = 'rgb(140,220,160)';
    x.fillRect(R * 0.04, -R * 0.26, R * 0.24, R * 0.5);
  } else {
    line(x, [0, -R * 0.3, 0, R * 0.28], 'rgb(200,200,210)', Math.max(2, R * 0.06));
    line(x, [-R * 0.3, -R * 0.16, R * 0.3, -R * 0.16], 'rgb(200,200,210)', Math.max(2, R * 0.06));
    disc(x, -R * 0.24, R * 0.02, R * 0.09, 'rgb(250,200,90)');
    disc(x, R * 0.24, R * 0.02, R * 0.09, 'rgb(250,200,90)');
  }
}

const LABELS = ['Parity', 'Disparate', 'Compare'];

function sock(x: CanvasRenderingContext2D, sx: number, sy: number, s: number, rot: number): void {
  x.save();
  x.translate(sx, sy);
  x.rotate(rot);
  for (let i = 0; i < 4; i++) {
    x.fillStyle = i % 2 === 0 ? 'rgb(240,110,110)' : 'rgb(250,230,140)';
    x.fillRect(-s * 0.18, i * s * 0.2, s * 0.36, s * 0.2);
  }
  x.fillStyle = 'rgb(240,110,110)';
  x.beginPath();
  x.ellipse(s * 0.06, s * 0.82, s * 0.28, s * 0.16, 0, 0, TAU);
  x.fill();
  x.restore();
}

export const par: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 36, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(22, 44, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(44, 74, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.1, H * 0.5, H * 0.07, 'rgb(240,240,220)');
  x.fillStyle = 'rgb(60,100,60)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  // posts and line
  line(x, [W * 0.2, H * 0.9, W * 0.2, H * 0.42], 'rgb(150,110,80)', Math.max(2, H * 0.03));
  line(x, [W * 0.8, H * 0.9, W * 0.8, H * 0.42], 'rgb(150,110,80)', Math.max(2, H * 0.03));
  line(x, [W * 0.2, H * 0.44, W * 0.5, H * 0.5, W * 0.8, H * 0.44], 'rgb(220,220,230)', Math.max(1, H * 0.012));
  const s = H * 0.22;
  const p1 = W * 0.42;
  const p2 = W * 0.58;
  const lineY = (px: number): number => H * 0.44 + (1 - Math.abs(px - W * 0.5) / (W * 0.3)) * H * 0.06;
  const flap = Math.sin(tt * 4) * 0.15 * (1 - smooth((tt - 3.2) / 0.6));
  sock(x, p1, lineY(p1), s, flap);
  // pegs
  for (const px of [p1, p2]) {
    x.fillStyle = 'rgb(200,160,110)';
    x.fillRect(px - W * 0.006, lineY(px) - H * 0.04, W * 0.012, H * 0.06);
  }
  // the matching sock blows in along a looping path
  const fly = smooth((tt - 0.8) / 2.2);
  const sx = lerp(W * 1.05, p2, fly) + Math.sin(fly * 9) * W * 0.04 * (1 - fly);
  const sy = lerp(H * 0.62, lineY(p2), fly) - Math.sin(fly * Math.PI) * H * 0.1;
  sock(x, sx, sy, s, (1 - fly) * tt * 3 + flap);
  // leaf dots blowing past
  if (tt < 4.6) {
    for (let i = 0; i < 16; i++) {
      const k = (tt * 0.45 + rnd(i, 1)) % 1;
      disc(x, W * 1.05 - k * W * 1.1, H * (0.45 + 0.4 * rnd(i, 2)) + Math.sin(k * 8 + i) * H * 0.04, dot(S), 'rgba(190,220,120,' + (0.5 + 0.5 * rnd(i, 3)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
