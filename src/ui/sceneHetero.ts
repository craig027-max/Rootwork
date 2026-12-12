/* Hetero (different) — a ~7s story scene: a long row of identical plain grey birds sits on a wire, all facing the same way and bobbing in time; one by one each bird ruffles its feathers and pops into a different bright colour and pattern, stripes, spots, a crest, a long tail, until the whole wire is a cheerful jumble of different birds bobbing to their own beat while separate confetti-like dots twinkle; then three pictograms (Heterogeneous, Heterodox, Heteronym) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, -R * 0.18, R * 0.1, R * 0.1, 'rgb(240,120,110)');
    x.fillStyle = 'rgb(120,190,250)';
    x.fillRect(R * 0.06, R * 0.0, R * 0.2, R * 0.2);
    x.fillStyle = 'rgb(250,210,90)';
    x.beginPath();
    x.moveTo(0, -R * 0.3);
    x.lineTo(-R * 0.12, -R * 0.08);
    x.lineTo(R * 0.12, -R * 0.08);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) {
      const s = i === 1 ? -1 : 1;
      line(x, [-R * 0.2 * s, -R * 0.2 + i * R * 0.2, R * 0.2 * s, -R * 0.2 + i * R * 0.2], i === 1 ? 'rgb(250,200,90)' : 'rgb(170,180,200)', Math.max(2, R * 0.06));
      line(x, [R * 0.2 * s, -R * 0.2 + i * R * 0.2, R * 0.1 * s, -R * 0.28 + i * R * 0.2], i === 1 ? 'rgb(250,200,90)' : 'rgb(170,180,200)', Math.max(2, R * 0.06));
    }
  } else {
    disc(x, -R * 0.14, R * 0.04, R * 0.12, 'rgb(150,210,150)');
    disc(x, R * 0.14, R * 0.04, R * 0.12, 'rgb(230,150,210)');
    x.strokeStyle = 'rgb(240,240,250)';
    x.lineWidth = Math.max(1.5, R * 0.04);
    x.beginPath();
    x.arc(0, -R * 0.12, R * 0.1, Math.PI * 1.2, Math.PI * 1.8);
    x.stroke();
  }
}

const LABELS = ['Heterogeneous', 'Heterodox', 'Heteronym'];

export const hetero: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(70, 110, smooth((tt - 1.2) / 2.4))) + ',' + Math.round(lerp(80, 160, smooth((tt - 1.2) / 2.4))) + ',' + Math.round(lerp(100, 210, smooth((tt - 1.2) / 2.4))) + ')';
  x.fillRect(0, 0, W, H);

  line(x, [0, H * 0.62, W, H * 0.66], 'rgb(40,40,50)', Math.max(1.5, H * 0.012));
  line(x, [W * 0.06, H * 0.62, W * 0.06, H], 'rgb(90,70,55)', Math.max(4, H * 0.04));
  line(x, [W * 0.94, H * 0.66, W * 0.94, H], 'rgb(90,70,55)', Math.max(4, H * 0.04));
  const cols = ['rgb(240,110,110)', 'rgb(250,200,70)', 'rgb(110,200,140)', 'rgb(120,170,250)', 'rgb(200,130,230)', 'rgb(250,150,60)'];
  for (let i = 0; i < 6; i++) {
    const bx = W * (0.16 + i * 0.136);
    const wy = H * 0.62 + (bx / W) * H * 0.04;
    const pop = smooth((tt - (0.8 + i * 0.32)) / 0.25);
    const own = pop > 0.9;
    const bob = own ? Math.sin(tt * (4 + i * 1.3) + i) * H * 0.02 : Math.sin(tt * 4) * H * 0.012;
    const c = pop > 0.5 ? (cols[i] ?? 'rgb(240,110,110)') : 'rgb(140,140,150)';
    const by = wy - H * 0.06 + bob;
    const ruffle = pop > 0 && pop < 1 ? 1.25 : 1;
    if (own && i === 3) line(x, [bx - H * 0.04, by + H * 0.02, bx - H * 0.12, by + H * 0.12], c, Math.max(3, H * 0.03));
    ell(x, bx, by, H * 0.05 * ruffle, H * 0.055 * ruffle, c);
    disc(x, bx + H * 0.035, by - H * 0.05, H * 0.03, c);
    disc(x, bx + H * 0.045, by - H * 0.055, Math.max(1, H * 0.009), 'rgb(20,20,20)');
    x.fillStyle = 'rgb(250,190,80)';
    x.beginPath();
    x.moveTo(bx + H * 0.06, by - H * 0.055);
    x.lineTo(bx + H * 0.085, by - H * 0.045);
    x.lineTo(bx + H * 0.06, by - H * 0.038);
    x.closePath();
    x.fill();
    if (own && i === 0) for (let s = 0; s < 3; s++) line(x, [bx - H * 0.03 + s * H * 0.025, by - H * 0.04, bx - H * 0.03 + s * H * 0.025, by + H * 0.04], 'rgb(250,240,240)', Math.max(1.2, H * 0.01));
    if (own && i === 2) for (let s = 0; s < 3; s++) disc(x, bx - H * 0.02 + s * H * 0.02, by + (s % 2) * H * 0.02, H * 0.01, 'rgb(250,250,200)');
    if (own && i === 4) for (let s = 0; s < 3; s++) line(x, [bx + H * 0.03, by - H * 0.075, bx + H * (0.01 + 0.02 * s), by - H * 0.12], c, Math.max(1.5, H * 0.012));
  }
  // confetti dots
  for (let i = 0; i < 16; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 5 + i * 2.1);
    const vis = smooth((tt - 1.0) / 2.0);
    disc(x, W * (0.05 + 0.9 * rnd(i, 1)), H * (0.4 + 0.5 * rnd(i, 2)), dot(S), 'rgba(255,240,200,' + (tw * (0.2 + 0.7 * vis)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
