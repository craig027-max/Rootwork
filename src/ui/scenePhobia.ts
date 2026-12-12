/* Phobia (fear) — a ~7s story scene: a kid sits reading in a big armchair while something glints in the dark above; a little spider slides down on its thread, the kid jumps, shivers with separate sweat-drop dots and ducks behind the chair to peek, and the spider waves; then three pictograms (Claustrophobia, Arachnophobia, Hydrophobia) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function spider(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, wave: number): void {
  for (let i = 0; i < 4; i++) {
    const a = 0.35 + i * 0.32;
    const lift = i === 0 ? wave : 0;
    line(x, [cx - r * 0.5, cy, cx - r * (1 + 0.7 * Math.cos(a)), cy + r * (Math.sin(a) * 0.9 - 0.2) - lift * r], 'rgb(60,40,70)', Math.max(1.5, r * 0.18));
    line(x, [cx + r * 0.5, cy, cx + r * (1 + 0.7 * Math.cos(a)), cy + r * (Math.sin(a) * 0.9 - 0.2)], 'rgb(60,40,70)', Math.max(1.5, r * 0.18));
  }
  disc(x, cx, cy, r, 'rgb(70,48,84)');
  disc(x, cx - r * 0.35, cy - r * 0.2, r * 0.22, 'rgb(250,250,250)');
  disc(x, cx + r * 0.35, cy - r * 0.2, r * 0.22, 'rgb(250,250,250)');
  disc(x, cx - r * 0.35, cy - r * 0.15, r * 0.1, 'rgb(20,20,30)');
  disc(x, cx + r * 0.35, cy - r * 0.15, r * 0.1, 'rgb(20,20,30)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    line(x, [-R * 0.3, -R * 0.34, R * 0.3, -R * 0.34, R * 0.3, R * 0.34, -R * 0.3, R * 0.34, -R * 0.3, -R * 0.34], 'rgb(200,200,215)', Math.max(1.5, R * 0.08));
    disc(x, 0, -R * 0.12, R * 0.11, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(250,170,60)';
    x.fillRect(-R * 0.12, 0, R * 0.24, R * 0.26);
  } else if (kind === 1) {
    spider(x, 0, R * 0.05, R * 0.2, 0);
  } else {
    x.fillStyle = 'rgb(90,170,240)';
    x.beginPath();
    x.moveTo(0, -R * 0.38);
    x.lineTo(R * 0.22, R * 0.02);
    x.lineTo(-R * 0.22, R * 0.02);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.08, R * 0.24, 'rgb(90,170,240)');
    line(x, [-R * 0.32, R * 0.3, R * 0.32, -R * 0.3], 'rgb(230,70,80)', Math.max(2, R * 0.1));
  }
}

const LABELS = ['Claustrophobia', 'Arachnophobia', 'Hydrophobia'];

export const phobia: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(28,26,44)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,56,84)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const cx = W * 0.3;
  const jump = smooth((tt - 1.6) / 0.3);
  const hide = smooth((tt - 2.3) / 0.5);
  const shake = tt > 1.9 && tt < 4.2 ? Math.sin(tt * 60) * W * 0.004 : 0;
  const kx = lerp(cx, cx - W * 0.07, hide) + shake;
  const ky = lerp(H * 0.56 - jump * H * 0.12, H * 0.5, hide);
  const chair = (): void => {
    x.fillStyle = 'rgb(170,70,70)';
    x.fillRect(cx - W * 0.09, H * 0.62, W * 0.18, H * 0.26);
    x.fillStyle = 'rgb(140,55,60)';
    x.fillRect(cx - W * 0.1, H * 0.46, W * 0.05, H * 0.42);
  };
  const kid = (): void => {
    x.fillStyle = 'rgb(250,170,60)';
    x.fillRect(kx - W * 0.025, ky, W * 0.05, H * 0.17);
    disc(x, kx, ky - H * 0.06, H * 0.065, 'rgb(240,200,160)');
    const wide = jump > 0.5 ? 1.9 : 1;
    disc(x, kx - H * 0.022, ky - H * 0.07, H * 0.009 * wide, 'rgb(30,30,40)');
    disc(x, kx + H * 0.022, ky - H * 0.07, H * 0.009 * wide, 'rgb(30,30,40)');
    if (jump < 0.5) {
      x.fillStyle = 'rgb(90,160,240)';
      x.fillRect(kx + W * 0.02, ky + H * 0.02, W * 0.05, H * 0.06);
    }
  };
  if (hide < 0.5) {
    chair();
    kid();
  } else {
    kid();
    chair();
  }
  // the spider slides down its thread
  const sx = W * 0.64;
  const sy = lerp(-H * 0.06, H * 0.56, smooth((tt - 0.3) / 1.3));
  line(x, [sx, 0, sx, sy], 'rgba(220,220,240,0.7)', 1);
  if (tt < 1.4) disc(x, sx, sy + H * 0.02, H * 0.012, 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  const wave = tt > 3.3 ? Math.abs(Math.sin(tt * 6)) * 0.8 : 0;
  spider(x, sx, sy + H * 0.06, H * 0.1, wave);
  // shiver: separate sweat drops fly off the kid
  if (tt > 1.9 && tt < 4.2) {
    for (let i = 0; i < 14; i++) {
      const k = ((tt - 1.9) * 1.3 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.1 + 0.8 * rnd(i, 2));
      const d = H * (0.09 + 0.14 * k);
      disc(x, kx + Math.cos(a) * d * 1.4, ky - H * 0.06 + Math.sin(a) * d, dot(S), 'rgba(150,210,255,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
