/* Null (none) — a ~7s story scene: a little figure sits on a wooden dock at dusk with a fishing line in the still water; the float bobs, dips under, the figure tugs and hauls up with all its might, and the line swings up with a bare empty hook dangling while separate drip dots fall and ripples spread; the figure slumps with a sigh; then three pictograms (Nullify, Nullity, Annul) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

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
    x.strokeStyle = 'rgb(240,100,90)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.beginPath();
    x.arc(0, 0, R * 0.26, 0, TAU);
    x.stroke();
    line(x, [-R * 0.18, R * 0.18, R * 0.18, -R * 0.18], 'rgb(240,100,90)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,200,220)';
    x.lineWidth = Math.max(2, R * 0.09);
    x.beginPath();
    x.ellipse(0, 0, R * 0.16, R * 0.26, 0, 0, TAU);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(240,235,220)';
    x.fillRect(-R * 0.2, -R * 0.28, R * 0.4, R * 0.56);
    line(x, [-R * 0.26, -R * 0.24, R * 0.26, R * 0.24], 'rgb(240,90,80)', Math.max(2, R * 0.08));
    line(x, [R * 0.26, -R * 0.24, -R * 0.26, R * 0.24], 'rgb(240,90,80)', Math.max(2, R * 0.08));
  }
}

const LABELS = ['Nullify', 'Nullity', 'Annul'];

export const nil: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(60, 40, smooth((tt - 3.2) / 1.5))) + ',' + Math.round(lerp(50, 40, smooth((tt - 3.2) / 1.5))) + ',' + Math.round(lerp(80, 66, smooth((tt - 3.2) / 1.5))) + ')';
  x.fillRect(0, 0, W, H);

  const wy = H * 0.78;
  x.fillStyle = 'rgb(40,70,100)';
  x.fillRect(0, wy, W, H - wy);
  // dock
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(0, wy - H * 0.06, W * 0.34, H * 0.05);
  for (let i = 0; i < 3; i++) x.fillRect(W * (0.04 + i * 0.12), wy - H * 0.02, W * 0.015, H * 0.14);
  const pull = smooth((tt - 1.8) / 0.6);
  const slump = smooth((tt - 2.8) / 0.5);
  // figure on the dock
  const bx = W * 0.27;
  const by = wy - H * 0.14 + slump * H * 0.02;
  ell(x, bx, by, H * 0.06, H * 0.09, 'rgb(90,150,220)');
  disc(x, bx + H * 0.01, by - H * 0.13 + slump * H * 0.03, H * 0.055, 'rgb(240,200,170)');
  // rod
  const tipX = bx + lerp(H * 0.5, H * 0.35, pull);
  const tipY = by - lerp(H * 0.2, H * 0.4, pull);
  line(x, [bx + H * 0.04, by, tipX, tipY], 'rgb(200,170,120)', Math.max(2, H * 0.02));
  // float and line
  const dip = tt > 1.0 && tt < 1.8 ? Math.max(0, Math.sin((tt - 1.0) * 12)) * H * 0.04 : 0;
  const flx = W * 0.62;
  if (pull < 0.05) {
    line(x, [tipX, tipY, flx, wy - H * 0.01 + dip], 'rgba(230,230,230,0.8)', 1);
    disc(x, flx, wy - H * 0.01 + dip, H * 0.025, 'rgb(240,80,70)');
  } else {
    const hx = lerp(flx, tipX + H * 0.05, pull) + Math.sin(tt * 5) * H * 0.03 * pull;
    const hy = lerp(wy, tipY + H * 0.25, pull);
    line(x, [tipX, tipY, hx, hy], 'rgba(230,230,230,0.8)', 1);
    disc(x, hx, hy - H * 0.1, H * 0.02, 'rgb(240,80,70)');
    x.strokeStyle = 'rgb(210,210,220)';
    x.lineWidth = Math.max(1.5, H * 0.015);
    x.beginPath();
    x.arc(hx - H * 0.02, hy, H * 0.025, 0, Math.PI);
    x.stroke();
  }
  // ripples and drips, separate dots
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const k = ((tt - 1.0) * 0.5) % 1;
    const vis = tt > 1.0 ? (1 - k) * 0.7 : 0.2;
    disc(x, flx + Math.cos(a) * H * (0.06 + 0.3 * k), wy + Math.sin(a) * H * (0.01 + 0.05 * k), dot(S) * 0.8, 'rgba(200,230,255,' + vis.toFixed(3) + ')');
  }
  if (pull > 0.5 && tt < 4.4) for (let i = 0; i < 5; i++) {
    const k = (tt * 1.5 + i / 5) % 1;
    disc(x, tipX + H * 0.03, tipY + H * 0.3 + k * (wy - tipY - H * 0.3), dot(S), 'rgba(200,230,255,' + (1 - k).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
