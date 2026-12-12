/* Ver (truth) — a ~7s story scene: an empty cookie plate sits on the floor with a trail of crumbs, and someone is hiding; a big magnifying glass sweeps along the crumb trail, following separate crumb dots, until it finds the true culprit: a puppy with crumbs on its nose, who wags sheepishly; then three pictograms (Verify, Verdict, Veracity) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.28, 'rgb(110,200,130)');
    line(x, [-R * 0.12, 0, -R * 0.02, R * 0.1, R * 0.14, -R * 0.1], 'rgb(250,250,250)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,90,80)';
    x.fillRect(-R * 0.08, -R * 0.3, R * 0.16, R * 0.24);
    x.fillRect(-R * 0.24, -R * 0.06, R * 0.48, R * 0.12);
    x.fillStyle = 'rgb(240,235,220)';
    x.fillRect(-R * 0.3, R * 0.14, R * 0.6, R * 0.16);
  } else {
    ell(x, 0, 0, R * 0.3, R * 0.17, 'rgb(240,240,250)');
    disc(x, 0, 0, R * 0.11, 'rgb(90,160,230)');
    disc(x, 0, 0, R * 0.05, 'rgb(20,20,30)');
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * (0.15 + 0.7 * (i / 4));
      line(x, [Math.cos(a) * R * 0.24, Math.sin(a) * R * 0.22, Math.cos(a) * R * 0.34, Math.sin(a) * R * 0.32], 'rgb(250,210,80)', Math.max(1, R * 0.04));
    }
  }
}

const LABELS = ['Verify', 'Verdict', 'Veracity'];

export const ver: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,26,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(120,90,70)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  // empty plate
  ell(x, W * 0.15, H * 0.84, W * 0.08, H * 0.03, 'rgb(220,225,235)');
  // a cushion the puppy hides behind
  const px = W * 0.78;
  const found = smooth((tt - 2.6) / 0.4);
  // puppy peeks up when found
  const py = H * 0.8 - found * H * 0.08;
  ell(x, px, py, H * 0.08, H * 0.05, 'rgb(220,170,110)');
  disc(x, px - H * 0.08, py - H * 0.05, H * 0.05, 'rgb(230,180,120)');
  ell(x, px - H * 0.06, py - H * 0.09, H * 0.015, H * 0.03, 'rgb(150,100,60)');
  disc(x, px - H * 0.1, py - H * 0.055, H * 0.008, 'rgb(30,30,30)');
  disc(x, px - H * 0.125, py - H * 0.04, H * 0.01, 'rgb(40,30,30)');
  for (let i = 0; i < 3; i++) disc(x, px - H * (0.11 + 0.012 * i), py - H * (0.03 - 0.01 * i), Math.max(1.2, H * 0.008), 'rgb(200,150,80)');
  const wag = Math.sin(tt * 18) * H * 0.03 * found;
  line(x, [px + H * 0.07, py - H * 0.01, px + H * 0.11, py - H * 0.05 + wag], 'rgb(220,170,110)', Math.max(2, H * 0.018));
  x.fillStyle = 'rgb(170,90,140)';
  x.fillRect(px - W * 0.1, H * 0.74 + found * H * 0.04, W * 0.2, H * 0.1);
  // crumb trail
  for (let i = 0; i < 10; i++) disc(x, W * (0.22 + i * 0.05), H * (0.86 + 0.01 * Math.sin(i * 2)), dot(S), 'rgb(210,160,90)');
  // magnifying glass sweeps along the trail
  const sweep = smooth((tt - 0.6) / 2.0);
  const mx = lerp(W * 0.22, W * 0.68, sweep);
  const my = H * 0.66 - Math.abs(Math.sin(sweep * 9)) * H * 0.03;
  x.strokeStyle = 'rgb(200,205,220)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.arc(mx, my, H * 0.08, 0, TAU);
  x.stroke();
  disc(x, mx, my, H * 0.07, 'rgba(180,220,255,0.25)');
  line(x, [mx + H * 0.06, my + H * 0.06, mx + H * 0.13, my + H * 0.14], 'rgb(150,100,60)', Math.max(3, H * 0.035));
  if (tt < 0.6) disc(x, px, H * 0.7, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate crumb dots hop under the glass, then sparkle at the find
  if (tt > 0.6 && tt < 4.2) {
    for (let i = 0; i < 14; i++) {
      const k = ((tt - 0.6) * 1.2 + rnd(i, 1)) % 1;
      const a = -Math.PI * rnd(i, 2);
      const ox = tt > 2.6 ? px - H * 0.1 : mx;
      disc(x, ox + Math.cos(a) * W * 0.08 * k, H * 0.76 + Math.sin(a) * H * 0.18 * k, dot(S), tt > 2.6 ? 'rgba(255,240,170,' + (1 - k).toFixed(3) + ')' : 'rgba(220,170,100,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
