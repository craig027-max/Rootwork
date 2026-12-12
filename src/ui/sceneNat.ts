/* Nat (born) — a ~7s story scene: in a misty dawn meadow a newborn foal lies curled in the grass beside its mother; it pushes up on shaky legs, wobbles, nearly topples, then stands for the first time while the mother nuzzles it and separate dew sparkles drift up; then three pictograms (Native, Innate, Prenatal) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, -R * 0.1, R * 0.2, 'rgb(110,200,110)');
    line(x, [0, -R * 0.02, 0, R * 0.2], 'rgb(150,110,70)', Math.max(2, R * 0.08));
    line(x, [0, R * 0.2, -R * 0.16, R * 0.32], 'rgb(150,110,70)', Math.max(1.5, R * 0.05));
    line(x, [0, R * 0.2, R * 0.16, R * 0.32], 'rgb(150,110,70)', Math.max(1.5, R * 0.05));
    line(x, [-R * 0.34, R * 0.2, R * 0.34, R * 0.2], 'rgb(90,160,80)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    x.beginPath();
    x.arc(0, 0, R * 0.32, 0, TAU);
    x.stroke();
    x.fillStyle = 'rgb(250,120,140)';
    x.beginPath();
    x.moveTo(0, R * 0.16);
    x.bezierCurveTo(-R * 0.26, -R * 0.02, -R * 0.12, -R * 0.2, 0, -R * 0.06);
    x.bezierCurveTo(R * 0.12, -R * 0.2, R * 0.26, -R * 0.02, 0, R * 0.16);
    x.fill();
  } else {
    ell(x, 0, 0, R * 0.24, R * 0.32, 'rgb(250,235,200)');
    disc(x, 0, R * 0.04, R * 0.1, 'rgb(250,190,120)');
    disc(x, R * 0.05, -R * 0.06, R * 0.05, 'rgb(250,190,120)');
  }
}

const LABELS = ['Native', 'Innate', 'Prenatal'];

function horse(x: CanvasRenderingContext2D, hx: number, groundY: number, s: number, legK: number, wob: number, neck: number, c: string, mane: string): void {
  // legK: 0 = folded on the ground, 1 = standing; wob: sideways sway
  const legLen = s * lerp(0.15, 1.1, legK);
  const by = groundY - legLen - s * 0.3;
  for (const [lx, sp] of [[-0.55, -1], [-0.35, 1], [0.4, -1], [0.6, 1]] as const) {
    const splay = (1 - legK * 0.85) * sp * s * 0.25 + wob * sp * s * 0.12;
    line(x, [hx + lx * s, by + s * 0.2, hx + lx * s + splay, groundY], c, Math.max(2, s * 0.16));
  }
  ell(x, hx + wob * s * 0.05, by, s * 0.85, s * 0.38, c);
  const nx = hx + s * 0.75;
  const ny = by - s * 0.2;
  const headX = nx + s * 0.35;
  const headY = lerp(by + s * 0.1, ny - s * 0.7, neck);
  line(x, [nx, ny, headX, headY], c, Math.max(3, s * 0.32));
  line(x, [nx - s * 0.05, ny - s * 0.1, headX - s * 0.1, headY - s * 0.05], mane, Math.max(2, s * 0.12));
  ell(x, headX + s * 0.2, headY + s * 0.08, s * 0.3, s * 0.16, c);
  disc(x, headX + s * 0.1, headY, Math.max(1, s * 0.06), 'rgb(20,20,30)');
  line(x, [hx - s * 0.85, by - s * 0.05, hx - s * 1.05, by + s * 0.45], mane, Math.max(2, s * 0.14));
}

export const nat: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(26, 70, smooth((tt - 0.4) / 2.4))) + ',' + Math.round(lerp(28, 90, smooth((tt - 0.4) / 2.4))) + ',' + Math.round(lerp(52, 120, smooth((tt - 0.4) / 2.4))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.1, H * lerp(1.0, 0.7, smooth((tt - 0.4) / 2.4)), H * 0.1, 'rgb(250,200,120)');
  x.fillStyle = 'rgb(70,120,70)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const g = H * 0.88;
  // mother, standing, lowers her head to nuzzle at the end
  const nuz = smooth((tt - 3.4) / 0.8);
  horse(x, W * 0.66, g, H * 0.2, 1, 0, lerp(1, 0.55, nuz), 'rgb(150,95,60)', 'rgb(70,45,30)');
  // foal: tries, wobbles, nearly topples, stands
  const up1 = smooth((tt - 0.8) / 0.8);
  const slip = tt > 1.6 && tt < 2.3 ? Math.sin(((tt - 1.6) / 0.7) * Math.PI) * 0.6 : 0;
  const up2 = smooth((tt - 2.2) / 0.9);
  const legK = Math.max(0, Math.min(1, up1 * 0.7 - slip + up2 * 0.3 + (tt > 2.2 ? slip * 0 : 0)));
  const wob = tt > 0.8 && tt < 3.6 ? Math.sin(tt * 9) * (1 - smooth((tt - 2.8) / 0.8)) : 0;
  horse(x, W * 0.36, g, H * 0.13, legK, wob, lerp(0.3, 0.9, legK), 'rgb(210,160,110)', 'rgb(120,80,50)');
  // dew sparkles drifting up as separate dots
  if (tt < 4.6) {
    for (let i = 0; i < 16; i++) {
      const k = (tt * 0.5 + rnd(i, 1)) % 1;
      disc(x, W * (0.05 + 0.9 * rnd(i, 2)), H * 0.9 - k * H * 0.45, dot(S), 'rgba(230,245,255,' + ((1 - k) * (0.5 + 0.5 * Math.sin(tt * 4 + i))).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
