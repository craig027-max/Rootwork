/* Dys (bad / faulty) — a ~7s story scene: a little clockwork toy mouse with a big key on its back rolls across a dark floor; its key slows and jerks, it sputters, a spring boings out of its side, a wheel rolls off and it tips over on its side with a puff of separate dust dots and a few loose bolts; then three pictograms (Dystopia, Dysphoria, Dysfunction) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
      x.fillStyle = 'rgb(120,120,140)';
      x.fillRect(-R * 0.3 + i * R * 0.2, -R * 0.1 - (i % 2) * R * 0.12, R * 0.16, R * 0.38 + (i % 2) * R * 0.12);
    }
    ell(x, 0, -R * 0.24, R * 0.3, R * 0.07, 'rgb(90,90,100)');
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.26, 'rgb(150,170,220)');
    x.strokeStyle = 'rgb(40,40,60)';
    x.lineWidth = Math.max(1.5, R * 0.05);
    x.beginPath();
    x.arc(0, R * 0.16, R * 0.1, Math.PI * 1.15, Math.PI * 1.85);
    x.stroke();
    disc(x, R * 0.1, -R * 0.02, R * 0.04, 'rgb(150,220,255)');
  } else {
    disc(x, 0, 0, R * 0.2, 'rgb(160,160,170)');
    disc(x, 0, 0, R * 0.08, 'rgb(40,40,50)');
    line(x, [-R * 0.3, -R * 0.3, R * 0.3, R * 0.3], 'rgb(240,90,80)', Math.max(2, R * 0.07));
  }
}

const LABELS = ['Dystopia', 'Dysphoria', 'Dysfunction'];

export const dys: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(30, 44, smooth((tt - 2.6) / 1.2))) + ',' + Math.round(lerp(30, 36, smooth((tt - 2.6) / 1.2))) + ',' + Math.round(lerp(40, 44, smooth((tt - 2.6) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(100,80,70)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const g = H * 0.86;
  const slow = smooth((tt - 1.0) / 1.4);
  const fall = smooth((tt - 2.4) / 0.4);
  const mx = W * 0.2 + W * 0.35 * smooth(tt / 2.4) + (tt > 1.4 && tt < 2.4 ? Math.sin(tt * 30) * W * 0.005 : 0);
  x.save();
  x.translate(mx, g - H * 0.04);
  x.rotate(-fall * 1.4);
  const c = 'rgb(170,170,185)';
  ell(x, 0, -H * 0.06, H * 0.12, H * 0.07, c);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(H * 0.1, -H * 0.1);
  x.lineTo(H * 0.2, -H * 0.04);
  x.lineTo(H * 0.1, -H * 0.02);
  x.closePath();
  x.fill();
  disc(x, H * 0.05, -H * 0.13, H * 0.035, 'rgb(230,170,180)');
  disc(x, H * 0.13, -H * 0.07, Math.max(1, H * 0.012), 'rgb(20,20,20)');
  disc(x, H * 0.2, -H * 0.04, Math.max(1, H * 0.01), 'rgb(230,120,140)');
  line(x, [-H * 0.12, -H * 0.05, -H * 0.22, -H * 0.1, -H * 0.26, -H * 0.04], 'rgb(150,150,160)', Math.max(1.5, H * 0.012));
  // wind-up key turning (slower and jerky)
  const ka = tt * 8 * (1 - slow) + (slow > 0 && slow < 1 ? Math.sin(tt * 25) * 0.3 : 0);
  line(x, [0, -H * 0.13, 0, -H * 0.18], 'rgb(200,170,90)', Math.max(2, H * 0.02));
  ell(x, Math.cos(ka) * H * 0.04, -H * 0.2, H * 0.03 * Math.abs(Math.cos(ka)) + H * 0.006, H * 0.03, 'rgb(220,190,90)');
  ell(x, -Math.cos(ka) * H * 0.04, -H * 0.2, H * 0.03 * Math.abs(Math.cos(ka)) + H * 0.006, H * 0.03, 'rgb(220,190,90)');
  // spring boinging out
  const spr = smooth((tt - 2.0) / 0.3);
  if (spr > 0) {
    const pts: number[] = [];
    for (let i = 0; i <= 12; i++) pts.push(-H * 0.02 + Math.sin(i * 1.6) * H * 0.02, -H * 0.06 + i * H * 0.012 * spr * (1 + 0.2 * Math.sin(tt * 20)));
    line(x, pts, 'rgb(220,220,230)', Math.max(1.5, H * 0.012));
  }
  disc(x, -H * 0.06, 0, H * 0.025, 'rgb(60,60,70)');
  if (fall < 0.3) disc(x, H * 0.06, 0, H * 0.025, 'rgb(60,60,70)');
  x.restore();
  // a wheel rolls away
  if (fall >= 0.3) {
    const wk = Math.min(1, (tt - 2.5) / 1.2);
    disc(x, mx + wk * W * 0.2, g - H * 0.025, H * 0.025, 'rgb(60,60,70)');
  }
  // dust and loose bolts, separate dots
  for (let i = 0; i < 16; i++) {
    const k = Math.max(0, Math.min(1, (tt - 2.6) / 1.4 + rnd(i, 1) * 0.2));
    const vis = tt > 2.6 && tt < 4.6 ? 1 - k : 0;
    disc(x, mx + (rnd(i, 2) - 0.5) * W * 0.2 * (0.3 + k), g - H * 0.02 - Math.sin(Math.PI * k) * H * 0.1 * rnd(i, 3), dot(S), i % 4 === 0 ? 'rgba(200,200,210,' + vis.toFixed(3) + ')' : 'rgba(200,170,140,' + vis.toFixed(3) + ')');
  }
  if (tt < 2.6) for (let i = 0; i < 12; i++) disc(x, W * (0.05 + 0.9 * rnd(i, 7)), g + H * 0.05 + rnd(i, 8) * H * 0.05, dot(S) * 0.7, 'rgba(180,150,120,0.5)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
