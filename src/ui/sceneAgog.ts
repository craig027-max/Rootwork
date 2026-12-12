/* Agog (leader) — a ~7s story scene: on a snowy plain a sled stands still with a team of fluffy dogs lying in pairs, unsure which way to go; the lead dog at the front stands, sniffs the wind, lifts its nose and gives a short bark, and the whole team leaps up and follows it in a neat line, the sled swooshing along a curving trail while separate snow-spray dots fly; then three pictograms (Demagogue, Pedagogue, Synagogue) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(240,140,110)';
    x.beginPath();
    x.moveTo(-R * 0.24, -R * 0.08);
    x.lineTo(R * 0.14, -R * 0.24);
    x.lineTo(R * 0.14, R * 0.24);
    x.lineTo(-R * 0.24, R * 0.08);
    x.closePath();
    x.fill();
    for (let i = 1; i < 3; i++) {
      x.strokeStyle = 'rgb(250,220,120)';
      x.lineWidth = Math.max(1.5, R * 0.04);
      x.beginPath();
      x.arc(R * 0.14, 0, R * 0.08 * i, -0.7, 0.7);
      x.stroke();
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(70,120,90)';
    x.fillRect(-R * 0.04, -R * 0.28, R * 0.36, R * 0.26);
    disc(x, -R * 0.2, -R * 0.02, R * 0.08, 'rgb(250,200,160)');
    ell(x, -R * 0.2, R * 0.2, R * 0.1, R * 0.1, 'rgb(150,170,230)');
    line(x, [-R * 0.12, R * 0.06, R * 0.06, -R * 0.14], 'rgb(220,190,140)', Math.max(1.5, R * 0.04));
  } else {
    x.fillStyle = 'rgb(200,190,170)';
    x.fillRect(-R * 0.28, -R * 0.06, R * 0.56, R * 0.32);
    x.beginPath();
    x.arc(0, -R * 0.06, R * 0.2, Math.PI, 0);
    x.fill();
    for (let i = 0; i < 3; i++) {
      x.fillStyle = 'rgb(110,150,210)';
      x.beginPath();
      x.arc(-R * 0.16 + i * R * 0.16, R * 0.12, R * 0.05, Math.PI, 0);
      x.fill();
      x.fillRect(-R * 0.21 + i * R * 0.16, R * 0.12, R * 0.1, R * 0.08);
    }
  }
}

const LABELS = ['Demagogue', 'Pedagogue', 'Synagogue'];

export const agog: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(70, 130, smooth((tt - 1.4) / 1.6))) + ',' + Math.round(lerp(90, 170, smooth((tt - 1.4) / 1.6))) + ',' + Math.round(lerp(120, 210, smooth((tt - 1.4) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(235,240,250)';
  x.fillRect(0, H * 0.7, W, H * 0.3);
  const go = smooth((tt - 1.6) / 0.6);
  const run = Math.max(0, tt - 1.6);
  const shift = go * ((run * 0.12) % 1) * 0;
  void shift;
  // curving trail lines in the snow
  for (let i = 0; i < 3; i++) {
    const k = ((tt * 0.8 * go) + i / 3) % 1;
    line(x, [W * (1 - k), H * 0.86, W * (1 - k) - W * 0.08, H * 0.87], 'rgba(170,190,220,' + (0.8 * go).toFixed(3) + ')', Math.max(1.5, H * 0.012));
  }
  const g = H * 0.84;
  const lx = W * 0.72 + go * W * 0.04;
  const dogs: number[] = [];
  for (let i = 0; i < 5; i++) dogs.push(lx - i * H * 0.17);
  // sled and lines
  const sx = lx - 5 * H * 0.17 - H * 0.06;
  line(x, [sx + H * 0.08, g - H * 0.06, lx, g - H * 0.06], 'rgb(150,90,60)', Math.max(1.2, H * 0.01));
  x.fillStyle = 'rgb(170,110,60)';
  x.fillRect(sx - H * 0.1, g - H * 0.1, H * 0.18, H * 0.06);
  line(x, [sx - H * 0.14, g - H * 0.02, sx + H * 0.1, g - H * 0.02, sx + H * 0.13, g - H * 0.06], 'rgb(90,70,60)', Math.max(2, H * 0.016));
  for (let i = 0; i < 5; i++) {
    const dx = dogs[i] ?? lx;
    const lead = i === 0;
    const up = lead ? smooth((tt - 0.6) / 0.3) : go;
    const gallop = go > 0.9 ? Math.abs(Math.sin(tt * 12 + i)) * H * 0.025 : 0;
    const dy = g - H * 0.02 - up * H * 0.05 - gallop;
    const c = i % 2 === 0 ? 'rgb(120,120,135)' : 'rgb(170,150,130)';
    ell(x, dx, dy, H * 0.065, H * 0.035 + up * H * 0.005, c);
    ell(x, dx, dy + H * 0.012, H * 0.04, H * 0.018, 'rgb(240,240,245)');
    const sniff = lead && tt > 0.9 && tt < 1.6 ? Math.sin(tt * 8) * H * 0.012 : 0;
    const nose = lead && tt > 1.2 && tt < 1.6 ? -H * 0.03 : 0;
    disc(x, dx + H * 0.06, dy - H * 0.03 * up - H * 0.01 + sniff + nose, H * 0.028, c);
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(dx + H * 0.05, dy - H * 0.05 * up - H * 0.03 + nose);
    x.lineTo(dx + H * 0.055, dy - H * 0.05 * up - H * 0.06 + nose);
    x.lineTo(dx + H * 0.07, dy - H * 0.05 * up - H * 0.035 + nose);
    x.closePath();
    x.fill();
    if (up > 0.5) for (const l of [-0.04, 0.04]) line(x, [dx + H * l, dy + H * 0.02, dx + H * l + (go > 0.9 ? Math.sin(tt * 12 + i + l * 50) * H * 0.02 : 0), g], c, Math.max(1.5, H * 0.014));
    line(x, [dx - H * 0.06, dy - H * 0.01, dx - H * 0.09, dy - H * 0.05], c, Math.max(2, H * 0.018));
  }
  // bark arcs from the leader
  if (tt > 1.3 && tt < 1.7) {
    x.strokeStyle = 'rgba(80,90,120,0.8)';
    x.lineWidth = Math.max(1.5, H * 0.012);
    for (let i = 1; i < 3; i++) {
      x.beginPath();
      x.arc((dogs[0] ?? lx) + H * 0.1, g - H * 0.14, H * 0.04 * i, -0.6, 0.6);
      x.stroke();
    }
  }
  // snow spray dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.9 + rnd(i, 1)) % 1;
    const vis = 0.2 + 0.7 * go;
    disc(x, W * (0.1 + 0.8 * rnd(i, 2)) - k * W * 0.08 * go, g - Math.sin(Math.PI * k) * H * 0.08, dot(S), 'rgba(255,255,255,' + (vis * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
