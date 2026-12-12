/* Necro (an ending that gives way to new life) — a ~7s story scene: an old grey tree stump stands quiet in a misty forest at dawn; little by little it comes alive: a tiny mouse peeks from a hole at its base and carries in a leaf, soft mushrooms pop up on its side, and a green acorn sprout uncurls from its top while separate gentle pollen dots drift; then three pictograms (Necropolis, Necrosis, Necromancy) snap together. Kid-gentle and calm, no scary imagery. No words unless opts.reveal; reduced motion is one calm frame. */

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
    for (let i = 0; i < 3; i++) {
      const hx = -R * 0.22 + i * R * 0.22;
      x.fillStyle = 'rgb(170,170,190)';
      x.fillRect(hx - R * 0.08, -R * 0.02 - (i % 2) * R * 0.08, R * 0.16, R * 0.3 + (i % 2) * R * 0.08);
      x.beginPath();
      x.arc(hx, -R * 0.02 - (i % 2) * R * 0.08, R * 0.08, Math.PI, 0);
      x.fill();
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(170,150,110)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.12, R * 0.28, 0.6, 0, TAU);
    x.fill();
    line(x, [-R * 0.14, R * 0.2, R * 0.14, -R * 0.2], 'rgb(120,100,70)', Math.max(1.5, R * 0.04));
  } else {
    line(x, [-R * 0.24, R * 0.26, R * 0.12, -R * 0.1], 'rgb(150,110,80)', Math.max(2, R * 0.07));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      line(x, [R * 0.16, -R * 0.14, R * 0.16 + Math.cos(a) * R * 0.14, -R * 0.14 + Math.sin(a) * R * 0.14], 'rgb(200,170,255)', Math.max(1.5, R * 0.05));
    }
  }
}

const LABELS = ['Necropolis', 'Necrosis', 'Necromancy'];

export const necro: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(40, 70, smooth((tt - 0.5) / 3))) + ',' + Math.round(lerp(46, 90, smooth((tt - 0.5) / 3))) + ',' + Math.round(lerp(60, 90, smooth((tt - 0.5) / 3))) + ')';
  x.fillRect(0, 0, W, H);

  // misty far trees
  for (let i = 0; i < 6; i++) {
    x.fillStyle = 'rgba(90,110,110,0.5)';
    x.fillRect(W * (0.05 + i * 0.17), H * 0.3, W * 0.03, H * 0.6);
  }
  x.fillStyle = 'rgb(60,90,60)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const cx = W * 0.5;
  const g = H * 0.86;
  const life = smooth((tt - 0.6) / 2.6);
  // stump
  const sc = 'rgb(' + Math.round(lerp(120, 140, life)) + ',' + Math.round(lerp(115, 100, life)) + ',' + Math.round(lerp(110, 75, life)) + ')';
  x.fillStyle = sc;
  x.fillRect(cx - H * 0.18, g - H * 0.3, H * 0.36, H * 0.3);
  ell(x, cx, g - H * 0.3, H * 0.18, H * 0.05, 'rgb(190,160,120)');
  ell(x, cx, g - H * 0.3, H * 0.1, H * 0.025, 'rgb(170,140,100)');
  ell(x, cx - H * 0.08, g - H * 0.06, H * 0.05, H * 0.06, 'rgb(40,30,25)');
  // mouse peeks, carries a leaf in
  const peek = smooth((tt - 1.0) / 0.4) * (1 - smooth((tt - 2.4) / 0.4));
  const run = Math.max(0, Math.min(1, (tt - 1.6) / 0.8));
  if (peek > 0) {
    const mx = cx - H * 0.08 - H * 0.12 * Math.sin(Math.PI * run) * peek;
    ell(x, mx - H * 0.02, g - H * 0.035, H * 0.04, H * 0.028, 'rgb(170,150,140)');
    disc(x, mx - H * 0.05, g - H * 0.06, H * 0.016, 'rgb(220,180,180)');
    disc(x, mx - H * 0.065, g - H * 0.035, Math.max(1, H * 0.008), 'rgb(20,20,20)');
    if (run > 0.3) ell(x, mx - H * 0.08, g - H * 0.03, H * 0.025, H * 0.012, 'rgb(220,150,60)');
  }
  // mushrooms
  const mu = smooth((tt - 1.8) / 0.6);
  for (let i = 0; i < 3; i++) {
    const mx = cx + H * (0.19 + 0.03 * i);
    const my = g - H * (0.08 + 0.07 * i);
    x.fillStyle = 'rgb(240,200,150)';
    x.beginPath();
    x.arc(mx, my, H * 0.035 * mu, -Math.PI / 2, Math.PI / 2);
    x.fill();
  }
  // sprout from the top
  const sp = smooth((tt - 2.2) / 1.2);
  if (sp > 0) {
    line(x, [cx + H * 0.03, g - H * 0.32, cx + H * 0.03, g - H * 0.32 - H * 0.14 * sp], 'rgb(110,190,90)', Math.max(2, H * 0.02));
    ell(x, cx - H * 0.01, g - H * 0.32 - H * 0.12 * sp, H * 0.04 * sp, H * 0.02 * sp, 'rgb(120,200,90)');
    ell(x, cx + H * 0.07, g - H * 0.32 - H * 0.14 * sp, H * 0.04 * sp, H * 0.02 * sp, 'rgb(120,200,90)');
  }
  // gentle pollen dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.18 + rnd(i, 1)) % 1;
    disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 5 + i) * W * 0.02, H * (0.85 - 0.45 * k), dot(S), 'rgba(250,240,190,' + ((1 - k) * (0.3 + 0.6 * life)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
