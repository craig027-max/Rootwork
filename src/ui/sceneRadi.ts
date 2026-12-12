/* Radi (ray) — a ~7s story scene: a grey cloud hides the sun over a closed flower bud; the sun slides out and bold beams shoot out from it in every direction, separate light-speck dots streaming along them, and the bud opens wide; then three pictograms (Radiate, Radio, Radiant) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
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
    disc(x, 0, 0, R * 0.12, 'rgb(250,200,60)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(x, [Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2, Math.cos(a) * R * 0.44, Math.sin(a) * R * 0.44], 'rgb(250,220,120)', Math.max(1.4, R * 0.07));
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,120,80)';
    x.fillRect(-R * 0.4, -R * 0.16, R * 0.8, R * 0.46);
    disc(x, -R * 0.15, R * 0.07, R * 0.13, 'rgb(60,40,30)');
    disc(x, R * 0.2, R * 0.07, R * 0.06, 'rgb(250,220,150)');
    line(x, [R * 0.2, -R * 0.16, R * 0.34, -R * 0.44], 'rgb(200,210,230)', Math.max(1.2, R * 0.05));
  } else {
    x.fillStyle = 'rgb(160,220,250)';
    x.beginPath();
    x.moveTo(0, -R * 0.36);
    x.lineTo(R * 0.3, -R * 0.06);
    x.lineTo(0, R * 0.36);
    x.lineTo(-R * 0.3, -R * 0.06);
    x.closePath();
    x.fill();
    disc(x, R * 0.3, -R * 0.32, R * 0.06, 'rgb(255,255,255)');
  }
}

const LABELS = ['Radiate', 'Radio', 'Radiant'];

export const radi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,40,60)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,120,70)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  const sx = W * 0.3;
  const sy = H * 0.58;
  const out = smooth((tt - 0.8) / 0.8);
  const beam = smooth((tt - 1.4) / 0.8);
  if (beam > 0) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.15;
      const r0 = H * 0.12;
      const r1 = r0 + beam * H * 0.3;
      const ey = sy + Math.sin(a) * r1;
      if (ey < H * 0.36 && Math.sin(a) < 0) {
        const k = (sy - H * 0.36) / Math.max(0.001, -Math.sin(a) * r1);
        line(x, [sx + Math.cos(a) * r0, sy + Math.sin(a) * r0, sx + Math.cos(a) * r1 * k, H * 0.36], 'rgba(250,215,100,0.8)', Math.max(2, H * 0.03));
      } else line(x, [sx + Math.cos(a) * r0, sy + Math.sin(a) * r0, sx + Math.cos(a) * r1, ey], 'rgba(250,215,100,0.8)', Math.max(2, H * 0.03));
      for (let j = 0; j < 3; j++) {
        const ph = ((still ? 0.5 : tt * 0.8) + j / 3 + rnd(i, 1)) % 1;
        const rr = r0 + ph * (r1 - r0) + H * 0.04;
        const yy = sy + Math.sin(a) * rr;
        if (yy < H * 0.36) continue;
        disc(x, sx + Math.cos(a) * rr, yy, dot(S), 'rgba(255,250,220,' + (beam * (1 - ph)).toFixed(3) + ')');
      }
    }
  }
  disc(x, sx, sy, H * 0.11, 'rgb(250,200,50)');
  // the cloud slides off
  const cx = lerp(sx, -W * 0.25, out);
  ell(x, cx, sy, W * 0.12, H * 0.09, 'rgb(150,155,170)');
  ell(x, cx - W * 0.07, sy + H * 0.03, W * 0.07, H * 0.07, 'rgb(150,155,170)');
  ell(x, cx + W * 0.07, sy + H * 0.03, W * 0.08, H * 0.07, 'rgb(150,155,170)');
  // the flower bud opens
  const fx = W * 0.72;
  const fy = H * 0.66;
  line(x, [fx, H * 0.9, fx, fy], 'rgb(80,160,80)', Math.max(2, H * 0.025));
  const bloom = smooth((tt - 2.2) / 1.0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    const d = lerp(H * 0.01, H * 0.07, bloom);
    ell(x, fx + Math.cos(a) * d, fy + Math.sin(a) * d, H * lerp(0.025, 0.05, bloom), H * lerp(0.06, 0.05, bloom), 'rgb(250,130,90)');
  }
  disc(x, fx, fy, H * 0.035 * (0.5 + bloom * 0.5), 'rgb(250,220,80)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
