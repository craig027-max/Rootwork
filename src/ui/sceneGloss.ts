/* Gloss (tongue) — a ~7s story scene: a shaggy anteater with a long snout ambles up to a tall red anthill at sunset; it sniffs, pokes its snout into the top, and a super long pink tongue flicks in and out, zip zip, slurping up separate little dots of ants as it licks its lips happily; then three pictograms (Glossary, Polyglot, Epiglottis) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(240,235,220)';
    x.fillRect(-R * 0.3, -R * 0.2, R * 0.28, R * 0.4);
    x.fillRect(R * 0.02, -R * 0.2, R * 0.28, R * 0.4);
    for (let i = 0; i < 3; i++) {
      line(x, [-R * 0.24, -R * 0.1 + i * R * 0.1, -R * 0.08, -R * 0.1 + i * R * 0.1], 'rgb(150,150,170)', Math.max(1.5, R * 0.04));
      line(x, [R * 0.08, -R * 0.1 + i * R * 0.1, R * 0.24, -R * 0.1 + i * R * 0.1], 'rgb(150,150,170)', Math.max(1.5, R * 0.04));
    }
  } else if (kind === 1) {
    const cs = ['rgb(250,140,120)', 'rgb(140,200,250)', 'rgb(250,210,90)'];
    for (let i = 0; i < 3; i++) ell(x, -R * 0.18 + i * R * 0.18, -R * 0.08 + (i % 2) * R * 0.18, R * 0.12, R * 0.09, cs[i] ?? 'rgb(250,140,120)');
  } else {
    line(x, [-R * 0.1, -R * 0.3, -R * 0.1, R * 0.3], 'rgb(240,150,160)', Math.max(3, R * 0.1));
    line(x, [R * 0.12, -R * 0.3, R * 0.12, R * 0.3], 'rgb(240,150,160)', Math.max(3, R * 0.1));
    line(x, [-R * 0.1, -R * 0.06, R * 0.06, -R * 0.16], 'rgb(250,220,120)', Math.max(2, R * 0.07));
  }
}

const LABELS = ['Glossary', 'Polyglot', 'Epiglottis'];

export const gloss: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(70, 110, smooth((tt - 2.6) / 1.2))) + ',' + Math.round(lerp(50, 70, smooth((tt - 2.6) / 1.2))) + ',' + Math.round(lerp(70, 70, smooth((tt - 2.6) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.86, H * 0.6, H * 0.1, 'rgb(250,160,90)');
  x.fillStyle = 'rgb(170,120,70)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const g = H * 0.86;
  // anthill
  const hx = W * 0.66;
  x.fillStyle = 'rgb(190,90,60)';
  x.beginPath();
  x.moveTo(hx - H * 0.14, g);
  x.lineTo(hx - H * 0.03, g - H * 0.38);
  x.lineTo(hx + H * 0.03, g - H * 0.38);
  x.lineTo(hx + H * 0.14, g);
  x.closePath();
  x.fill();
  // anteater walks in
  const inK = smooth(tt / 1.2);
  const ax = lerp(W * 0.1, hx - H * 0.62, inK);
  const ay = g - H * 0.14;
  const c = 'rgb(120,100,85)';
  const bob = inK < 1 ? Math.abs(Math.sin(tt * 8)) * H * 0.01 : 0;
  ell(x, ax, ay - bob, H * 0.17, H * 0.09, c);
  x.fillStyle = 'rgb(90,75,65)';
  x.beginPath();
  x.moveTo(ax - H * 0.12, ay - H * 0.06 - bob);
  x.quadraticCurveTo(ax - H * 0.3, ay - H * 0.22, ax - H * 0.34, ay - bob);
  x.quadraticCurveTo(ax - H * 0.25, ay + H * 0.05, ax - H * 0.12, ay + H * 0.02 - bob);
  x.fill();
  for (const lx of [-0.1, -0.03, 0.05, 0.11]) {
    x.fillStyle = c;
    x.fillRect(ax + H * lx - H * 0.016, ay + H * 0.05, H * 0.032, H * 0.09);
  }
  // snout reaching toward the anthill top, rising with the sniff
  const sniff = smooth((tt - 1.2) / 0.5);
  const tipX = ax + H * 0.15 + sniff * H * 0.2;
  const tipY = ay - H * 0.03 - sniff * H * 0.1;
  line(x, [ax + H * 0.12, ay - H * 0.03, tipX, tipY], c, Math.max(5, H * 0.06));
  line(x, [ax + H * 0.12, ay - H * 0.03, tipX, tipY], 'rgb(140,120,100)', Math.max(2, H * 0.025));
  disc(x, ax + H * 0.15, ay - H * 0.07, Math.max(1, H * 0.012), 'rgb(20,20,20)');
  // tongue flicks into the top of the hill
  const fl = tt > 1.8 && tt < 3.8 ? Math.max(0, Math.sin((tt - 1.8) * 9)) : 0;
  if (fl > 0) line(x, [tipX, tipY, tipX + (hx - tipX) * fl, tipY + (g - H * 0.38 - tipY) * fl], 'rgb(240,120,150)', Math.max(2.5, H * 0.028));
  // happy lick after
  if (tt > 3.9 && tt < 4.5) line(x, [tipX, tipY, tipX + H * 0.04, tipY - H * 0.03 * Math.sin((tt - 3.9) * 10)], 'rgb(240,120,150)', Math.max(2.5, H * 0.028));
  // ants: separate dots marching on the hill
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.25 + rnd(i, 1)) % 1;
    const side = i % 2 === 0 ? -1 : 1;
    const gone = tt > 1.8 && rnd(i, 2) < smooth((tt - 1.8) / 2.0) * 0.5;
    if (gone) continue;
    disc(x, hx + side * (H * 0.14 - k * H * 0.11) + (rnd(i, 3) - 0.5) * H * 0.02, g - k * H * 0.38, dot(S) * 0.85, 'rgb(40,25,25)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
