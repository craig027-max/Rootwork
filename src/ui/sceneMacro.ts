/* Macro (large · whole) — a ~7s story scene: one lonely puzzle piece sits on a table; more pieces fly in from every side and click together, separate sparkle dots popping at each click, until the whole picture is done: a sunny hill with a tree; then three pictograms (Macro, Macrocosm, Macroeconomics) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(220,225,240)';
    x.lineWidth = Math.max(1.6, R * 0.07);
    x.strokeRect(-R * 0.4, -R * 0.4, R * 0.8, R * 0.8);
    x.fillStyle = 'rgb(120,200,250)';
    x.fillRect(-R * 0.3, -R * 0.3, R * 0.6, R * 0.6);
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.12, 'rgb(250,200,60)');
    for (let i = 0; i < 3; i++) {
      x.strokeStyle = 'rgba(200,210,230,0.8)';
      x.lineWidth = Math.max(1, R * 0.04);
      x.beginPath();
      x.arc(0, 0, R * (0.2 + i * 0.1), 0, TAU);
      x.stroke();
      const a = i * 2.1;
      disc(x, Math.cos(a) * R * (0.2 + i * 0.1), Math.sin(a) * R * (0.2 + i * 0.1), R * 0.05, 'rgb(120,200,250)');
    }
  } else {
    line(x, [-R * 0.4, R * 0.3, -R * 0.15, 0, R * 0.05, R * 0.12, R * 0.38, -R * 0.3], 'rgb(120,230,140)', Math.max(1.6, R * 0.08));
    line(x, [-R * 0.42, R * 0.4, R * 0.42, R * 0.4], 'rgb(200,210,230)', Math.max(1.2, R * 0.05));
  }
}

const LABELS = ['Macro', 'Macrocosm', 'Macroeconomics'];

export const macro: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(36,28,24)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(0, H * 0.92, W, H * 0.08);
  const pw = W * 0.12;
  const ph = H * 0.16;
  const ox = W * 0.5 - pw * 2;
  const oy = H * 0.4;
  // a 4 x 3 picture built from pieces; each piece's colour comes from the scene it belongs to
  const col = (c: number, r: number): string => {
    if (r === 0) return c === 3 ? 'rgb(250,210,80)' : 'rgb(120,180,240)';
    if (r === 1) return c === 1 ? 'rgb(60,130,60)' : c === 2 ? 'rgb(120,190,90)' : 'rgb(130,190,240)';
    return c === 1 ? 'rgb(110,80,50)' : 'rgb(100,180,80)';
  };
  for (let i = 0; i < 12; i++) {
    const c = i % 4;
    const r = Math.floor(i / 4);
    const order = i === 5 ? 0 : 1 + ((i * 7) % 11);
    const k = order === 0 ? 1 : smooth((tt - 0.6 - order * 0.22) / 0.3);
    if (k <= 0) continue;
    const a = rnd(i, 1) * TAU;
    const tx = ox + c * pw;
    const ty = oy + r * ph;
    const px = lerp(tx + Math.cos(a) * W * 0.6, tx, k);
    const py = lerp(ty + Math.sin(a) * H * 0.6, ty, k);
    x.fillStyle = col(c, r);
    x.fillRect(px + 1, py + 1, pw - 2, ph - 2);
    disc(x, px + pw, py + ph / 2, Math.min(pw, ph) * 0.14, col(c, r));
    const age = tt - 0.9 - order * 0.22;
    if (order > 0 && age > 0 && age < 0.9) {
      for (let j = 0; j < 10; j++) {
        const b = (j / 6) * TAU;
        disc(x, tx + pw / 2 + Math.cos(b) * (pw * 0.3 + age * pw), ty + ph / 2 + Math.sin(b) * (ph * 0.3 + age * ph), dot(S), 'rgba(255,240,180,' + (1 - age / 0.9).toFixed(3) + ')');
      }
    }
  }
  if (tt > 3.4) {
    const g = smooth((tt - 3.4) / 0.4);
    x.strokeStyle = 'rgba(250,220,140,' + (0.8 * g).toFixed(3) + ')';
    x.lineWidth = Math.max(2, H * 0.02);
    x.strokeRect(ox - 3, oy - 3, pw * 4 + 6, ph * 3 + 6);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
