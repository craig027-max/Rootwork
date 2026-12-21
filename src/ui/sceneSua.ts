/* Sua (urge / persuade) — a ~7s story scene: on a moonlit tide pool a big spiral shell sits shut and still; a kid's hand slowly wiggles a strand of seaweed closer and closer, the shell rocks, and a shy hermit crab is coaxed out, creeps forward and takes the treat while separate bubbles rise; then three pictograms (Persuade, Assuage, Suave) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(240,200,160)';
    x.beginPath();
    x.ellipse(-R * 0.1, R * 0.12, R * 0.22, R * 0.12, 0, 0, Math.PI);
    x.fill();
    line(x, [R * 0.0, -R * 0.02, R * 0.28, -R * 0.02], 'rgb(250,200,90)', Math.max(2, R * 0.07));
    line(x, [R * 0.16, -R * 0.14, R * 0.3, -R * 0.02, R * 0.16, R * 0.1], 'rgb(250,200,90)', Math.max(2, R * 0.07));
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.28, 'rgb(140,200,250)');
    x.strokeStyle = 'rgb(30,40,60)';
    x.lineWidth = Math.max(1.5, R * 0.05);
    for (const s of [-1, 1]) {
      x.beginPath();
      x.arc(s * R * 0.1, -R * 0.04, R * 0.05, 0, Math.PI);
      x.stroke();
    }
    x.beginPath();
    x.arc(0, R * 0.06, R * 0.1, 0.3, Math.PI - 0.3);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(60,60,80)';
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.12);
    x.lineTo(R * 0.3, -R * 0.12);
    x.lineTo(R * 0.16, -R * 0.02);
    x.lineTo(-R * 0.16, -R * 0.02);
    x.closePath();
    x.fill();
    x.fillRect(-R * 0.16, -R * 0.32, R * 0.32, R * 0.22);
    x.fillStyle = 'rgb(240,90,90)';
    x.beginPath();
    x.moveTo(0, R * 0.08);
    x.lineTo(-R * 0.16, R * 0.0);
    x.lineTo(-R * 0.16, R * 0.18);
    x.closePath();
    x.moveTo(0, R * 0.08);
    x.lineTo(R * 0.16, R * 0.0);
    x.lineTo(R * 0.16, R * 0.18);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Persuade', 'Assuage', 'Suave'];

export const sua: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(14, 30, smooth((tt - 2.4) / 1.6))) + ',' + Math.round(lerp(20, 46, smooth((tt - 2.4) / 1.6))) + ',' + Math.round(lerp(40, 76, smooth((tt - 2.4) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,110,140)';
  x.fillRect(0, H * 0.6, W, H * 0.4);
  x.fillStyle = 'rgb(180,160,120)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  // shell, rocking when tempted
  const sx = W * 0.4;
  const sy = H * 0.8;
  const rock = tt > 1.4 && tt < 2.4 ? Math.sin(tt * 18) * 0.12 : 0;
  const peek = smooth((tt - 2.2) / 0.8);
  const step = smooth((tt - 3.0) / 0.8);
  const shx = sx + step * W * 0.08;
  // crab legs and claws in front of the shell opening
  if (peek > 0) {
    const cx = shx + W * 0.06 + peek * W * 0.02;
    for (let i = 0; i < 3; i++) line(x, [cx - W * 0.01, sy + H * 0.02, cx + W * 0.02 + i * W * 0.012, sy + H * 0.08 + Math.sin(tt * 12 + i) * H * 0.01 * step], 'rgb(240,110,80)', Math.max(1.5, H * 0.015));
    disc(x, cx + W * 0.035 * peek, sy - H * 0.02, H * 0.035 * peek, 'rgb(240,110,80)');
    line(x, [cx, sy - H * 0.02, cx + W * 0.005, sy - H * 0.09 * peek], 'rgb(240,110,80)', Math.max(1, H * 0.012));
    line(x, [cx + W * 0.012, sy - H * 0.02, cx + W * 0.018, sy - H * 0.09 * peek], 'rgb(240,110,80)', Math.max(1, H * 0.012));
    disc(x, cx + W * 0.005, sy - H * 0.09 * peek, Math.max(1, H * 0.014), 'rgb(20,20,30)');
    disc(x, cx + W * 0.018, sy - H * 0.09 * peek, Math.max(1, H * 0.014), 'rgb(20,20,30)');
  }
  x.save();
  x.translate(shx, sy);
  x.rotate(rock);
  x.fillStyle = 'rgb(240,220,190)';
  x.beginPath();
  x.ellipse(0, 0, W * 0.07, H * 0.11, -0.4, 0, TAU);
  x.fill();
  x.strokeStyle = 'rgb(200,150,120)';
  x.lineWidth = Math.max(1.5, H * 0.018);
  x.beginPath();
  for (let i = 0; i <= 30; i++) {
    const a = i * 0.45;
    const r = H * 0.09 - i * H * 0.0028;
    if (i === 0) x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  x.stroke();
  x.restore();
  // hand wiggling seaweed treat closer
  const near = smooth((tt - 0.4) / 2.0) * (1 - smooth((tt - 3.8) / 0.5));
  const hx = lerp(W * 0.92, shx + W * 0.16, near);
  const wig = Math.sin(tt * 6) * H * 0.03;
  if (near > 0.01) {
    line(x, [W * 1.05, H * 0.5, hx, H * 0.7], 'rgb(240,200,160)', Math.max(4, H * 0.06));
    ell(x, hx, H * 0.7, W * 0.025, H * 0.045, 'rgb(240,200,160)');
    const pts: number[] = [];
    for (let i = 0; i <= 8; i++) pts.push(hx - i * W * 0.01, H * 0.72 + i * H * 0.012 + Math.sin(tt * 6 + i * 0.8) * H * 0.012 + wig * (i / 8));
    line(x, pts, 'rgb(90,180,90)', Math.max(2, H * 0.025));
  }
  // rising bubbles
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.4 + rnd(i, 1)) % 1;
    disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.01, H * 0.92 - k * H * 0.32, dot(S), 'rgba(200,230,255,' + ((1 - k) * 0.8).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
