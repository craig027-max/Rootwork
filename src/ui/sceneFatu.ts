/* Fatu (foolish) — a ~7s story scene: a proud plump hen struts across a farmyard with a shiny cooking pot perched on her head like a crown, chest out and nose high; the pot slips down over her eyes, she marches blindly into a wooden barrel, wobbles, and the pot pops off in a high arc and lands on top of the barrel with a clang while she blinks, then giggles with a bounce and separate grain-speck dots scatter; then three pictograms (Fatuous, Infatuated, Fatuity) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.26, 'rgb(250,215,110)');
    disc(x, -R * 0.1, -R * 0.06, R * 0.06, 'rgb(250,250,250)');
    disc(x, R * 0.1, -R * 0.06, R * 0.06, 'rgb(250,250,250)');
    disc(x, -R * 0.06, -R * 0.06, R * 0.025, 'rgb(40,30,30)');
    disc(x, R * 0.14, -R * 0.06, R * 0.025, 'rgb(40,30,30)');
    line(x, [-R * 0.12, R * 0.1, -R * 0.04, R * 0.16, R * 0.04, R * 0.08, R * 0.12, R * 0.14], 'rgb(150,60,60)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      disc(x, s * R * 0.08, -R * 0.06, R * 0.1, 'rgb(250,110,150)');
    }
    x.fillStyle = 'rgb(250,110,150)';
    x.beginPath();
    x.moveTo(-R * 0.17, -R * 0.02);
    x.lineTo(R * 0.17, -R * 0.02);
    x.lineTo(0, R * 0.22);
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(180,130,240)';
    x.beginPath();
    x.moveTo(-R * 0.26, R * 0.2);
    x.lineTo(-R * 0.3, -R * 0.2);
    x.lineTo(-R * 0.08, -R * 0.02);
    x.lineTo(0, -R * 0.26);
    x.lineTo(R * 0.08, -R * 0.02);
    x.lineTo(R * 0.3, -R * 0.2);
    x.lineTo(R * 0.26, R * 0.2);
    x.closePath();
    x.fill();
    for (const px of [-0.3, 0, 0.3]) disc(x, R * px, px === 0 ? -R * 0.3 : -R * 0.24, R * 0.05, 'rgb(250,210,90)');
  }
}

const LABELS = ['Fatuous', 'Infatuated', 'Fatuity'];

export const fatu: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(120, 150, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(170, 190, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(220, 230, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  const g = H * 0.86;
  x.fillStyle = 'rgb(110,170,90)';
  x.fillRect(0, g, W, H - g);
  // barrel
  const brx = W * 0.62;
  x.fillStyle = 'rgb(150,100,60)';
  x.fillRect(brx, g - H * 0.2, H * 0.14, H * 0.2);
  line(x, [brx, g - H * 0.14, brx + H * 0.14, g - H * 0.14], 'rgb(90,60,40)', Math.max(1.5, H * 0.014));
  line(x, [brx, g - H * 0.06, brx + H * 0.14, g - H * 0.06], 'rgb(90,60,40)', Math.max(1.5, H * 0.014));
  const s = H * 0.1;
  const march = smooth(tt / 2.0);
  const bump = tt > 2.0 && tt < 2.5 ? Math.sin(((tt - 2.0) / 0.5) * Math.PI) : 0;
  const hx = lerp(W * 0.12, W * 0.5, march) - bump * s * 0.5;
  const walkBob = tt < 2.0 ? Math.abs(Math.sin(tt * 9)) * s * 0.12 : 0;
  const giggle = tt > 3.0 && tt < 4.4 ? Math.abs(Math.sin(tt * 10)) * s * 0.12 : 0;
  const hy = g - s * 0.9 - walkBob - giggle;
  // hen
  ell(x, hx, hy, s * 1.1, s * 0.85, 'rgb(240,235,225)');
  line(x, [hx - s * 1.0, hy - s * 0.2, hx - s * 1.5, hy - s * 0.9], 'rgb(230,225,215)', Math.max(3, s * 0.35));
  ell(x, hx - s * 0.1, hy, s * 0.5, s * 0.35, 'rgb(220,210,195)');
  line(x, [hx - s * 0.3, hy + s * 0.8, hx - s * 0.3, g, hx + s * 0.3, hy + s * 0.8, hx + s * 0.3, g], 'rgb(250,170,60)', Math.max(2, s * 0.14));
  const hdx = hx + s * 1.05;
  const hdy = hy - s * 0.85 - bump * s * 0.1;
  disc(x, hdx, hdy, s * 0.5, 'rgb(240,235,225)');
  x.fillStyle = 'rgb(250,180,60)';
  x.beginPath();
  x.moveTo(hdx + s * 0.4, hdy - s * 0.05);
  x.lineTo(hdx + s * 0.85, hdy + s * 0.08);
  x.lineTo(hdx + s * 0.4, hdy + s * 0.2);
  x.closePath();
  x.fill();
  ell(x, hdx + s * 0.2, hdy + s * 0.45, s * 0.12, s * 0.2, 'rgb(230,60,60)');
  const slide = smooth((tt - 1.2) / 0.4);
  const covered = tt > 1.5 && tt < 2.6;
  if (!covered) disc(x, hdx + s * 0.22, hdy - s * 0.1, Math.max(1.2, s * 0.09), 'rgb(30,20,20)');
  // pot: on head, slides down, pops off onto the barrel
  const fly = Math.max(0, Math.min(1, (tt - 2.2) / 0.8));
  let potX = hdx;
  let potY = hdy - s * 0.55 + slide * s * 0.45;
  if (tt >= 2.2) {
    potX = lerp(hdx, brx + H * 0.07, fly);
    potY = lerp(hdy - s * 0.1, g - H * 0.2 - s * 0.3, fly) - Math.sin(Math.PI * fly) * H * 0.35;
  }
  x.fillStyle = 'rgb(130,135,150)';
  x.beginPath();
  x.moveTo(potX - s * 0.45, potY - s * 0.3);
  x.lineTo(potX + s * 0.45, potY - s * 0.3);
  x.lineTo(potX + s * 0.35, potY + s * 0.3);
  x.lineTo(potX - s * 0.35, potY + s * 0.3);
  x.closePath();
  x.fill();
  line(x, [potX - s * 0.45, potY - s * 0.2, potX - s * 0.6, potY - s * 0.2], 'rgb(90,95,110)', Math.max(2, s * 0.14));
  line(x, [potX + s * 0.45, potY - s * 0.2, potX + s * 0.6, potY - s * 0.2], 'rgb(90,95,110)', Math.max(2, s * 0.14));
  // clang burst
  if (tt > 3.0 && tt < 3.5) for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4;
    line(x, [potX + Math.cos(a) * s * 0.7, potY + Math.sin(a) * s * 0.7, potX + Math.cos(a) * s * 1.0, potY + Math.sin(a) * s * 1.0], 'rgb(250,220,90)', Math.max(1.5, H * 0.012));
  }
  // grain specks
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.4 + rnd(i, 1)) % 1;
    disc(x, W * (0.04 + 0.92 * rnd(i, 2)), g + H * 0.04 - Math.sin(Math.PI * k) * H * 0.1 * rnd(i, 3), dot(S), 'rgba(250,225,120,' + (0.9 * (1 - k * 0.5)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
