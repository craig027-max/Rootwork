/* Nihil (nothing) — a ~7s story scene: on a sunny beach a fine sandcastle with two towers and a flag stands beside a watching seagull; a big smooth wave rolls up the sand, washes over the castle until it melts flat, and slides back leaving only smooth rippled sand while separate foam dots fizz and the seagull tilts its head and shrugs its wings; then three pictograms (Annihilate, Nihilism, Nil) snap together. Kid-gentle, no words unless opts.reveal; reduced motion is one calm frame. */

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
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      disc(x, Math.cos(a) * R * (0.12 + 0.18 * (i % 2)), Math.sin(a) * R * (0.12 + 0.18 * (i % 2)), R * 0.05, 'rgb(250,200,90)');
    }
    line(x, [-R * 0.1, -R * 0.1, R * 0.1, R * 0.1], 'rgb(240,100,90)', Math.max(2, R * 0.06));
    line(x, [R * 0.1, -R * 0.1, -R * 0.1, R * 0.1], 'rgb(240,100,90)', Math.max(2, R * 0.06));
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,210,240)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.setLineDash([R * 0.1, R * 0.1]);
    x.beginPath();
    x.arc(0, 0, R * 0.26, 0, TAU);
    x.stroke();
    x.setLineDash([]);
  } else {
    line(x, [-R * 0.3, R * 0.3, -R * 0.3, -R * 0.3], 'rgb(220,220,230)', Math.max(2, R * 0.06));
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.3, -R * 0.3, R * 0.5, R * 0.3);
    x.strokeStyle = 'rgb(255,255,255)';
    x.lineWidth = Math.max(2, R * 0.06);
    x.beginPath();
    x.ellipse(-R * 0.05, -R * 0.15, R * 0.07, R * 0.1, 0, 0, TAU);
    x.stroke();
  }
}

const LABELS = ['Annihilate', 'Nihilism', 'Nil'];

export const nihil: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(120, 140, smooth((tt - 2.4) / 1.6))) + ',' + Math.round(lerp(185, 200, smooth((tt - 2.4) / 1.6))) + ',' + Math.round(lerp(240, 240, smooth((tt - 2.4) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  const sandTop = H * 0.7;
  x.fillStyle = 'rgb(240,215,160)';
  x.fillRect(0, sandTop, W, H - sandTop);
  // wave front position
  let wx = W * 0.84;
  if (tt >= 1.8 && tt < 3.4) wx = lerp(W * 0.84, W * 0.2, smooth((tt - 1.8) / 0.7));
  if (tt >= 3.4) wx = lerp(W * 0.2, W * 0.84, smooth((tt - 3.4) / 1.2));
  x.fillStyle = 'rgb(70,150,215)';
  x.fillRect(wx, H * 0.6, W - wx, H * 0.4);
  line(x, [wx, H * 0.6, wx, H], 'rgba(255,255,255,0.9)', Math.max(2, H * 0.02));
  // castle melts when the wave arrives
  const cx = W * 0.45;
  const base = H * 0.88;
  const f = 1 - smooth((tt - 2.1) / 0.5);
  if (f > 0.03) {
    x.save();
    x.translate(0, base);
    x.scale(1, f);
    x.translate(0, -base);
    x.fillStyle = 'rgb(225,190,125)';
    x.fillRect(cx - H * 0.2, base - H * 0.14, H * 0.4, H * 0.14);
    x.fillRect(cx - H * 0.22, base - H * 0.3, H * 0.12, H * 0.3);
    x.fillRect(cx + H * 0.1, base - H * 0.3, H * 0.12, H * 0.3);
    x.fillRect(cx - H * 0.05, base - H * 0.22, H * 0.1, H * 0.22);
    for (const bxo of [-0.22, -0.16, 0.1, 0.16]) x.fillRect(cx + H * bxo, base - H * 0.34, H * 0.05, H * 0.04);
    line(x, [cx, base - H * 0.22, cx, base - H * 0.36], 'rgb(120,90,60)', Math.max(1.5, H * 0.012));
    x.fillStyle = 'rgb(240,90,90)';
    x.beginPath();
    x.moveTo(cx, base - H * 0.36);
    x.lineTo(cx + H * 0.07, base - H * 0.33);
    x.lineTo(cx, base - H * 0.3);
    x.closePath();
    x.fill();
    x.restore();
  }
  // smooth ripple lines in the sand after the wave
  const rip = smooth((tt - 3.8) / 0.8);
  for (let i = 0; i < 3; i++) line(x, [W * 0.2, sandTop + H * (0.1 + 0.06 * i), W * 0.45, sandTop + H * (0.08 + 0.06 * i), W * 0.7, sandTop + H * (0.1 + 0.06 * i)], 'rgba(200,165,110,' + (0.8 * rip).toFixed(3) + ')', Math.max(1.5, H * 0.012));
  // seagull watches, tilts its head, shrugs
  const gx = W * 0.14;
  const gy = base - H * 0.1;
  const tilt = tt > 3.2 ? Math.sin(Math.min(1, (tt - 3.2) / 0.6) * Math.PI * 0.5) * 0.4 : 0;
  const shrug = tt > 4.0 && tt < 4.8 ? Math.sin(((tt - 4.0) / 0.8) * Math.PI) * H * 0.03 : 0;
  line(x, [gx - H * 0.02, gy + H * 0.05, gx - H * 0.02, base, gx + H * 0.03, gy + H * 0.05, gx + H * 0.03, base], 'rgb(250,170,60)', Math.max(1.5, H * 0.012));
  ell(x, gx, gy, H * 0.08, H * 0.055, 'rgb(250,250,250)');
  ell(x, gx - H * 0.04, gy - H * 0.02 - shrug, H * 0.05, H * 0.025, 'rgb(190,195,205)');
  x.save();
  x.translate(gx + H * 0.06, gy - H * 0.06);
  x.rotate(tilt);
  disc(x, 0, 0, H * 0.035, 'rgb(250,250,250)');
  disc(x, H * 0.01, -H * 0.005, Math.max(1, H * 0.009), 'rgb(20,20,20)');
  x.fillStyle = 'rgb(250,170,60)';
  x.beginPath();
  x.moveTo(H * 0.03, -H * 0.005);
  x.lineTo(H * 0.07, H * 0.01);
  x.lineTo(H * 0.03, H * 0.02);
  x.closePath();
  x.fill();
  x.restore();
  // foam dots along the wave front, plus sparkles
  for (let i = 0; i < 16; i++) {
    const jy = H * (0.62 + 0.36 * rnd(i, 1));
    const jx = (rnd(i, 2) - 0.5) * W * 0.04;
    const fz = 0.5 + 0.5 * Math.sin(tt * 8 + i * 2);
    disc(x, wx + jx, jy, dot(S), 'rgba(255,255,255,' + (0.5 + 0.5 * fz).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
