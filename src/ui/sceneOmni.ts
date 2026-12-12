/* Omni (all) — a ~7s story scene: a big sleepy bear sits by a stream with berries, a fish and a honey pot around it, all glinting; the bear wakes up hungry and gobbles them all up one after another, crumbs flying as separate dots, then pats its round full tummy; then three pictograms (Omnivore, Omnipotent, Omnipresent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    ell(x, 0, R * 0.08, R * 0.34, R * 0.14, 'rgb(230,235,245)');
    ell(x, -R * 0.12, R * 0.02, R * 0.1, R * 0.06, 'rgb(110,200,90)');
    ell(x, R * 0.12, R * 0.02, R * 0.12, R * 0.05, 'rgb(250,150,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,210,60)';
    x.beginPath();
    x.moveTo(R * 0.06, -R * 0.36);
    x.lineTo(-R * 0.16, R * 0.04);
    x.lineTo(0, R * 0.04);
    x.lineTo(-R * 0.06, R * 0.36);
    x.lineTo(R * 0.18, -R * 0.06);
    x.lineTo(R * 0.02, -R * 0.06);
    x.closePath();
    x.fill();
  } else {
    disc(x, 0, 0, R * 0.12, 'rgb(250,200,60)');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      disc(x, Math.cos(a) * R * 0.28, Math.sin(a) * R * 0.28, R * 0.06, 'rgb(140,210,250)');
    }
  }
}

const LABELS = ['Omnivore', 'Omnipotent', 'Omnipresent'];

export const omni: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,32,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,120,70)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  x.fillStyle = 'rgb(60,120,190)';
  x.fillRect(W * 0.7, H * 0.84, W * 0.3, H * 0.06);
  const bx = W * 0.4;
  const awake = smooth((tt - 0.8) / 0.4);
  const full = smooth((tt - 3.0) / 0.6);
  // bear
  ell(x, bx, H * 0.72, H * (0.14 + 0.03 * full), H * (0.13 + 0.02 * full), 'rgb(140,90,60)');
  disc(x, bx, H * 0.53, H * 0.08, 'rgb(150,100,65)');
  disc(x, bx - H * 0.06, H * 0.47, H * 0.03, 'rgb(150,100,65)');
  disc(x, bx + H * 0.06, H * 0.47, H * 0.03, 'rgb(150,100,65)');
  ell(x, bx, H * 0.56, H * 0.035, H * 0.025, 'rgb(210,170,130)');
  disc(x, bx, H * 0.55, H * 0.01, 'rgb(30,20,20)');
  for (const s of [-1, 1]) {
    if (awake > 0.5) disc(x, bx + s * H * 0.03, H * 0.52, H * 0.01, 'rgb(20,20,20)');
    else line(x, [bx + s * H * 0.04, H * 0.52, bx + s * H * 0.02, H * 0.52], 'rgb(20,20,20)', 1.5);
  }
  const chomp = tt > 1.2 && tt < 3.0 ? Math.abs(Math.sin(tt * 12)) : 0;
  ell(x, bx, H * 0.58, H * 0.02, H * 0.008 + chomp * H * 0.01, 'rgb(90,40,40)');
  // foods vanish one by one
  const foods = [
    { fx: W * 0.18, t0: 1.2, draw: (fx: number, k: number) => { for (let i = 0; i < 3; i++) disc(x, fx + (i - 1) * H * 0.03, H * 0.82, H * 0.022 * (1 - k), 'rgb(200,50,90)'); } },
    { fx: W * 0.62, t0: 1.8, draw: (fx: number, k: number) => { ell(x, fx, H * 0.8, H * 0.06 * (1 - k), H * 0.025 * (1 - k), 'rgb(250,150,90)'); } },
    { fx: W * 0.76, t0: 2.4, draw: (fx: number, k: number) => { x.fillStyle = 'rgb(240,190,60)'; x.fillRect(fx - H * 0.04 * (1 - k), H * 0.78 - H * 0.04 * (1 - k), H * 0.08 * (1 - k), H * 0.08 * (1 - k)); } },
  ];
  for (const f of foods) {
    const k = smooth((tt - f.t0) / 0.4);
    if (k < 1) f.draw(lerp(f.fx, bx, k), k);
  }
  if (full > 0) line(x, [bx + H * 0.14, H * 0.66, bx + H * 0.06, H * 0.72 + Math.sin(tt * 6) * H * 0.02], 'rgb(150,100,65)', Math.max(3, H * 0.035));
  if (tt < 0.8) disc(x, W * 0.62, H * 0.76, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate crumb dots fly
  if (tt > 1.2 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.2) * 1.2 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.1 + 0.8 * rnd(i, 2));
      disc(x, bx + Math.cos(a) * W * 0.12 * k, H * 0.58 + Math.sin(a) * H * 0.2 * k + k * k * H * 0.15, dot(S), ['rgba(200,50,90,', 'rgba(250,150,90,', 'rgba(240,190,60,'][i % 3] + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
