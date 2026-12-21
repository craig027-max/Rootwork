/* Sangu (bloodline / family) — a ~7s story scene: a lone seed in the soil at dawn sprouts into a sapling and grows into a big leafy tree with branches spreading out level after level; on the top branch two grandparent birds settle, below them a pair of parent birds, and on the lowest branch a row of fluffy chicks pop up, each family member glowing warmly in turn while separate warm pollen dots drift; then three pictograms (Sanguine, Consanguinity, Sanguinary) snap together. Kid-gentle, no gory imagery. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.2, 'rgb(255,210,90)');
    x.strokeStyle = 'rgb(140,80,30)';
    x.lineWidth = Math.max(1.5, R * 0.04);
    x.beginPath();
    x.arc(0, R * 0.02, R * 0.1, 0.3, Math.PI - 0.3);
    x.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(x, [Math.cos(a) * R * 0.25, Math.sin(a) * R * 0.25, Math.cos(a) * R * 0.33, Math.sin(a) * R * 0.33], 'rgb(255,210,90)', Math.max(1.5, R * 0.05));
    }
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(240,140,160)';
    x.lineWidth = Math.max(2, R * 0.07);
    x.beginPath();
    x.arc(-R * 0.1, 0, R * 0.15, 0, TAU);
    x.stroke();
    x.beginPath();
    x.arc(R * 0.1, 0, R * 0.15, 0, TAU);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(220,90,100)';
    x.beginPath();
    x.moveTo(0, -R * 0.3);
    x.quadraticCurveTo(R * 0.24, R * 0.04, 0, R * 0.24);
    x.quadraticCurveTo(-R * 0.24, R * 0.04, 0, -R * 0.3);
    x.fill();
  }
}

const LABELS = ['Sanguine', 'Consanguinity', 'Sanguinary'];

export const sangu: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(50, 100, smooth((tt - 0.5) / 3))) + ',' + Math.round(lerp(40, 120, smooth((tt - 0.5) / 3))) + ',' + Math.round(lerp(60, 150, smooth((tt - 0.5) / 3))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(110,80,60)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const g = H * 0.88;
  const cx = W * 0.5;
  const grow = smooth((tt - 0.3) / 1.6);
  // trunk
  line(x, [cx, g, cx, g - H * 0.5 * grow], 'rgb(120,85,55)', Math.max(4, H * 0.06 * grow));
  const levels = [0.18, 0.32, 0.46];
  for (let l = 0; l < 3; l++) {
    const k = smooth((tt - (0.9 + l * 0.3)) / 0.5);
    if (k <= 0) continue;
    const ly = g - H * (levels[l] ?? 0.2);
    const span = H * (0.5 - l * 0.12) * k;
    line(x, [cx - span, ly - H * 0.02, cx, ly + H * 0.02, cx + span, ly - H * 0.02], 'rgb(120,85,55)', Math.max(3, H * 0.025));
    for (const s of [-1, 1]) ell(x, cx + s * span, ly - H * 0.04, H * 0.06 * k, H * 0.03 * k, 'rgb(90,160,80)');
  }
  ell(x, cx, g - H * 0.48, H * 0.14 * grow, H * 0.05 * grow, 'rgb(90,160,80)');
  // birds by level: grandparents top, parents middle, chicks bottom
  const bird = (bx: number, by: number, r: number, c: string, k: number): void => {
    if (k <= 0) return;
    ell(x, bx, by - r, r * k, r * 0.9 * k, c);
    disc(x, bx + r * 0.7, by - r * 1.6, r * 0.55 * k, c);
    disc(x, bx + r * 0.9, by - r * 1.7, Math.max(1, r * 0.15), 'rgb(20,20,20)');
  };
  const glow = (i: number): number => Math.max(0, Math.sin((tt - 2.8 - i * 0.25) * 4));
  const top = smooth((tt - 1.8) / 0.4);
  const mid = smooth((tt - 2.2) / 0.4);
  const low = smooth((tt - 2.6) / 0.4);
  const gl = (i: number, base: number[]): string => 'rgb(' + Math.round((base[0] ?? 0) + 30 * (tt > 2.8 && tt < 4.2 ? glow(i) : 0)) + ',' + Math.round((base[1] ?? 0) + 30 * (tt > 2.8 && tt < 4.2 ? glow(i) : 0)) + ',' + (base[2] ?? 0) + ')';
  bird(cx - H * 0.12, g - H * 0.46, H * 0.035, gl(0, [180, 180, 200]), top);
  bird(cx + H * 0.08, g - H * 0.46, H * 0.035, gl(0, [190, 170, 190]), top);
  bird(cx - H * 0.2, g - H * 0.32, H * 0.035, gl(1, [210, 120, 90]), mid);
  bird(cx + H * 0.16, g - H * 0.32, H * 0.035, gl(1, [200, 140, 80]), mid);
  for (let i = 0; i < 4; i++) bird(cx - H * 0.3 + i * H * 0.18, g - H * 0.18, H * 0.025, gl(2, [225, 205, 150]), low);
  // warm pollen dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.2 + rnd(i, 1)) % 1;
    disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02, H * (0.85 - 0.45 * k), dot(S), 'rgba(255,225,160,' + (0.75 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
