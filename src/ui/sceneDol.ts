/* Dol (grief) — a ~7s story scene: on an empty park bench at dusk a teddy bear sits forgotten while autumn leaves drift down as separate dots; the lamp flickers on, the bear's head slowly droops, and one tear rolls down and drips; then three pictograms (Doleful, Condolence, Indolent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.3, 'rgb(140,200,250)');
    disc(x, -R * 0.1, -R * 0.06, R * 0.04, 'rgb(30,40,60)');
    disc(x, R * 0.1, -R * 0.06, R * 0.04, 'rgb(30,40,60)');
    x.strokeStyle = 'rgb(30,40,60)';
    x.lineWidth = Math.max(1.5, R * 0.05);
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.12, Math.PI * 1.15, Math.PI * 1.85);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,130,150)';
    x.beginPath();
    x.moveTo(0, R * 0.28);
    x.bezierCurveTo(-R * 0.4, 0, -R * 0.2, -R * 0.3, 0, -R * 0.1);
    x.bezierCurveTo(R * 0.2, -R * 0.3, R * 0.4, 0, 0, R * 0.28);
    x.fill();
    x.fillStyle = 'rgb(250,240,220)';
    x.save();
    x.rotate(-0.6);
    x.fillRect(-R * 0.22, -R * 0.05, R * 0.44, R * 0.1);
    x.restore();
  } else {
    line(x, [-R * 0.32, R * 0.3, -R * 0.32, -R * 0.2], 'rgb(170,130,90)', Math.max(2, R * 0.06));
    line(x, [R * 0.32, R * 0.3, R * 0.32, -R * 0.2], 'rgb(170,130,90)', Math.max(2, R * 0.06));
    x.strokeStyle = 'rgb(140,220,160)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.beginPath();
    x.moveTo(-R * 0.32, -R * 0.14);
    x.quadraticCurveTo(0, R * 0.2, R * 0.32, -R * 0.14);
    x.stroke();
    disc(x, 0, R * 0.0, R * 0.07, 'rgb(250,200,160)');
  }
}

const LABELS = ['Doleful', 'Condolence', 'Indolent'];

export const dol: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(40, 22, smooth((tt - 0) / 3))) + ',' + Math.round(lerp(36, 24, smooth((tt - 0) / 3))) + ',' + Math.round(lerp(60, 44, smooth((tt - 0) / 3))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(50,70,50)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  // lamp post flickers on
  const lx = W * 0.9;
  line(x, [lx, H * 0.88, lx, H * 0.5], 'rgb(90,90,110)', Math.max(2, H * 0.025));
  const on = tt < 1.2 ? 0 : tt < 1.6 ? (Math.sin(tt * 60) > 0 ? 1 : 0.2) : 1;
  disc(x, lx, H * 0.5, H * 0.14 * on, 'rgba(255,220,140,0.18)');
  disc(x, lx, H * 0.5, H * 0.04, on > 0.5 ? 'rgb(255,225,150)' : 'rgb(110,110,120)');
  // bench
  const bx = W * 0.48;
  x.fillStyle = 'rgb(140,95,60)';
  x.fillRect(bx - W * 0.17, H * 0.7, W * 0.34, H * 0.04);
  x.fillRect(bx - W * 0.17, H * 0.56, W * 0.34, H * 0.035);
  for (const s of [-1, 1]) line(x, [bx + s * W * 0.15, H * 0.74, bx + s * W * 0.15, H * 0.88], 'rgb(90,90,110)', Math.max(2, H * 0.025));
  // teddy bear
  const tx = bx;
  const ty = H * 0.62;
  const droop = smooth((tt - 1.8) / 1.4);
  const bc = 'rgb(180,130,80)';
  ell(x, tx, ty + H * 0.02, W * 0.04, H * 0.09, bc);
  ell(x, tx - W * 0.03, ty + H * 0.08, W * 0.018, H * 0.03, bc);
  ell(x, tx + W * 0.03, ty + H * 0.08, W * 0.018, H * 0.03, bc);
  const hx = tx + droop * W * 0.006;
  const hy = ty - H * lerp(0.11, 0.06, droop);
  disc(x, hx - W * 0.022, hy - H * 0.06, H * 0.03, bc);
  disc(x, hx + W * 0.022, hy - H * 0.06, H * 0.03, bc);
  disc(x, hx, hy, H * 0.065, bc);
  ell(x, hx, hy + H * 0.025 + droop * H * 0.01, W * 0.012, H * 0.022, 'rgb(220,190,150)');
  disc(x, hx - W * 0.01, hy - H * 0.01 + droop * H * 0.01, Math.max(1, H * 0.012), 'rgb(20,20,30)');
  disc(x, hx + W * 0.01, hy - H * 0.01 + droop * H * 0.01, Math.max(1, H * 0.012), 'rgb(20,20,30)');
  // one tear rolls down and drips
  const tear = smooth((tt - 3.0) / 0.9);
  if (tear > 0 && tt < 4.6) {
    const tyy = hy + H * 0.005 + tear * H * 0.16;
    disc(x, hx + W * 0.012, tyy, H * 0.014, 'rgb(150,200,250)');
  }
  // autumn leaves drifting down as separate dots
  const cols = ['rgb(230,140,60)', 'rgb(220,90,60)', 'rgb(240,190,80)'];
  if (tt < 4.6) {
    for (let i = 0; i < 18; i++) {
      const k = (tt * 0.35 + rnd(i, 1)) % 1;
      disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 8 + i) * W * 0.03, H * 0.4 + k * H * 0.5, dot(S), cols[i % 3] ?? 'rgb(230,140,60)');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
