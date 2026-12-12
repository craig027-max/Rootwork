/* Techno (skill) — a ~7s story scene: a jumble of gears and parts lies on a workbench under a dim lamp; a wrench taps and twists with bursts of separate spark dots, the parts fly together and a little robot stands up and waves; then three pictograms (Technology, Technical, Technique) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function gear(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, a: number, c: string): void {
  for (let i = 0; i < 8; i++) {
    const t = a + (i / 8) * TAU;
    disc(x, cx + Math.cos(t) * r, cy + Math.sin(t) * r, r * 0.28, c);
  }
  disc(x, cx, cy, r * 0.85, c);
  disc(x, cx, cy, r * 0.32, 'rgb(40,40,55)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.28, -R * 0.24, R * 0.56, R * 0.36);
    x.fillStyle = 'rgb(200,205,220)';
    x.fillRect(-R * 0.36, R * 0.14, R * 0.72, R * 0.08);
  } else if (kind === 1) {
    gear(x, 0, 0, R * 0.24, 0.2, 'rgb(200,205,220)');
  } else {
    line(x, [-R * 0.3, R * 0.2, -R * 0.1, R * 0.05, R * 0.1, R * 0.15, R * 0.3, -R * 0.05], 'rgb(250,140,90)', Math.max(2, R * 0.1));
    line(x, [R * 0.12, -R * 0.1, R * 0.32, -R * 0.32], 'rgb(200,160,100)', Math.max(2, R * 0.08));
  }
}

const LABELS = ['Technology', 'Technical', 'Technique'];

export const techno: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,26,38)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(120,85,60)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const build = smooth((tt - 1.8) / 1.0);
  const cx = W * 0.5;
  // parts: scattered, then fly into a robot
  const parts = [
    { sx: 0.18, sy: 0.8, tx: 0, ty: 0.72, w: 0.1, h: 0.14, c: 'rgb(150,170,210)' },
    { sx: 0.8, sy: 0.8, tx: 0, ty: 0.57, w: 0.08, h: 0.1, c: 'rgb(170,190,230)' },
    { sx: 0.3, sy: 0.82, tx: -0.03, ty: 0.86, w: 0.025, h: 0.06, c: 'rgb(120,130,160)' },
    { sx: 0.66, sy: 0.82, tx: 0.03, ty: 0.86, w: 0.025, h: 0.06, c: 'rgb(120,130,160)' },
  ];
  for (const p of parts) {
    const px = lerp(W * p.sx, cx + W * p.tx, build) - Math.sin(Math.PI * build) * 0;
    const py = lerp(H * p.sy, H * p.ty, build) - Math.sin(Math.PI * build) * H * 0.15;
    x.fillStyle = p.c;
    x.fillRect(px - W * p.w / 2, py - H * p.h / 2, W * p.w, H * p.h);
  }
  if (build > 0.9) {
    disc(x, cx - W * 0.015, H * 0.56, H * 0.015, 'rgb(120,240,255)');
    disc(x, cx + W * 0.015, H * 0.56, H * 0.015, 'rgb(120,240,255)');
    const wave = tt > 3.0 ? Math.sin(tt * 8) * 0.5 : 0;
    line(x, [cx + W * 0.05, H * 0.68, cx + W * 0.09, H * 0.6 - wave * H * 0.06], 'rgb(150,170,210)', Math.max(2, H * 0.03));
    line(x, [cx - W * 0.05, H * 0.68, cx - W * 0.08, H * 0.76], 'rgb(150,170,210)', Math.max(2, H * 0.03));
    line(x, [cx, H * 0.52, cx, H * 0.47], 'rgb(150,170,210)', Math.max(1.5, H * 0.015));
    disc(x, cx, H * 0.46, H * 0.015, 'rgb(250,90,90)');
  }
  gear(x, lerp(W * 0.42, W * 0.12, build), H * 0.78, H * 0.05, tt * 2, 'rgb(220,180,80)');
  gear(x, lerp(W * 0.58, W * 0.88, build), H * 0.78, H * 0.04, -tt * 2.5, 'rgb(200,205,220)');
  // the wrench taps and twists
  const tw = tt > 0.8 && tt < 2.8 ? Math.sin(tt * 14) * 0.5 : 0;
  x.save();
  x.translate(W * 0.72, H * 0.58);
  x.rotate(-0.8 + tw);
  x.fillStyle = 'rgb(190,195,210)';
  x.fillRect(-W * 0.01, 0, W * 0.02, H * 0.2);
  disc(x, 0, 0, H * 0.04, 'rgb(190,195,210)');
  disc(x, 0, -H * 0.02, H * 0.02, 'rgb(24,26,38)');
  x.restore();
  if (tt < 0.8) disc(x, W * 0.5, H * 0.38, H * 0.015, 'rgba(255,230,140,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate spark dots
  if (tt > 0.9 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.9) * 1.3 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.05 + 0.9 * rnd(i, 2));
      disc(x, cx + Math.cos(a) * W * 0.18 * k, H * 0.74 + Math.sin(a) * H * 0.3 * k, dot(S), 'rgba(255,210,90,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
