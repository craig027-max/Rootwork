/* Mal (bad) — a ~7s story scene: a shiny toy robot rolls proudly across the floor; it starts to wobble, sparks fly, a wheel pops off, and it slumps over with grey smoke puffs drifting up as separate dots; then three pictograms (Malfunction, Malice, Malnutrition) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.26, 'rgb(170,180,200)');
    disc(x, 0, 0, R * 0.1, 'rgb(40,46,60)');
    line(x, [-R * 0.42, -R * 0.42, R * 0.42, R * 0.42], 'rgb(240,90,90)', Math.max(1.6, R * 0.08));
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.34, 'rgb(150,90,200)');
    line(x, [-R * 0.22, -R * 0.14, -R * 0.06, -R * 0.06], 'rgb(30,20,40)', Math.max(1.6, R * 0.07));
    line(x, [R * 0.22, -R * 0.14, R * 0.06, -R * 0.06], 'rgb(30,20,40)', Math.max(1.6, R * 0.07));
    line(x, [-R * 0.14, R * 0.16, R * 0.14, R * 0.16], 'rgb(30,20,40)', Math.max(1.6, R * 0.07));
  } else {
    x.strokeStyle = 'rgb(220,225,240)';
    x.lineWidth = Math.max(1.6, R * 0.07);
    x.beginPath();
    x.arc(0, -R * 0.06, R * 0.36, 0, Math.PI);
    x.stroke();
    disc(x, 0, R * 0.04, R * 0.07, 'rgb(150,160,180)');
  }
}

const LABELS = ['Malfunction', 'Malice', 'Malnutrition'];

export const mal: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,28,34)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,80,90)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const roll = smooth((tt - 0.3) / 1.4);
  const rx = lerp(W * 0.15, W * 0.5, roll);
  const wob = tt > 1.6 && tt < 2.6 ? Math.sin(tt * 30) * 0.12 : 0;
  const slump = smooth((tt - 2.6) / 0.5);
  const base = H * 0.86;
  // the loose wheel rolls away
  const off = smooth((tt - 2.4) / 0.9);
  disc(x, rx + W * 0.04 + off * W * 0.2, base - H * 0.03 + Math.sin(off * Math.PI) * -H * 0.06, H * 0.035, 'rgb(40,40,50)');
  if (off <= 0) disc(x, rx + W * 0.04, base - H * 0.03, H * 0.035, 'rgb(40,40,50)');
  disc(x, rx - W * 0.04, base - H * 0.03, H * 0.035, 'rgb(40,40,50)');
  x.save();
  x.translate(rx, base - H * 0.06);
  x.rotate(wob + slump * 0.45);
  x.fillStyle = 'rgb(150,170,200)';
  x.fillRect(-W * 0.06, -H * 0.2, W * 0.12, H * 0.2);
  x.fillStyle = 'rgb(170,190,220)';
  x.fillRect(-W * 0.045, -H * 0.33, W * 0.09, H * 0.12);
  const eye = slump > 0.5 ? 'rgb(60,60,70)' : 'rgb(120,240,250)';
  disc(x, -W * 0.018, -H * 0.27, H * 0.018, eye);
  disc(x, W * 0.018, -H * 0.27, H * 0.018, eye);
  line(x, [0, -H * 0.33, 0, -H * 0.38], 'rgb(150,170,200)', Math.max(1.4, H * 0.012));
  disc(x, 0, -H * 0.39, H * 0.012, slump > 0.5 ? 'rgb(90,40,40)' : 'rgb(250,80,80)');
  x.restore();
  // sparks then smoke
  for (let i = 0; i < 36; i++) {
    const k = tt - 1.7 - rnd(i, 1) * 0.6;
    if (k < 0 || k > 0.6) continue;
    const a = rnd(i, 2) * TAU;
    disc(x, rx + Math.cos(a) * k * W * 0.2, Math.max(H * 0.36, base - H * 0.2 + Math.sin(a) * k * H * 0.3), dot(S), 'rgba(255,220,90,' + (1 - k / 0.6).toFixed(3) + ')');
  }
  for (let i = 0; i < 18; i++) {
    const ph = ((still ? 0.4 : tt * 0.4) + rnd(i, 3)) % 1;
    const on = smooth((tt - 2.6 - rnd(i, 4) * 0.5) / 0.3);
    if (on <= 0) continue;
    disc(x, rx + W * 0.02 + Math.sin(ph * 5 + i) * W * 0.03, base - H * 0.3 - ph * H * 0.2, dot(S) * (1 + ph), 'rgba(170,170,180,' + (0.7 * on * (1 - ph)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
