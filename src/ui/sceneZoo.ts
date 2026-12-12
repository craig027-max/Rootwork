/* Zoo (animal) — a ~7s story scene: dark bushes with pairs of glowing eyes blinking inside; the sky lightens, leaves burst as separate dots and out step a giraffe, an elephant and a little bird that flutters across; then three pictograms (Zoology, Zoo, Protozoa) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.04, R * 0.08, R * 0.12, 'rgb(170,120,80)');
    for (let i = 0; i < 3; i++) disc(x, -R * 0.16 + i * R * 0.12, -R * 0.1, R * 0.05, 'rgb(170,120,80)');
    x.strokeStyle = 'rgb(220,225,240)';
    x.lineWidth = Math.max(1.5, R * 0.07);
    x.beginPath();
    x.arc(-R * 0.04, 0, R * 0.26, 0, TAU);
    x.stroke();
    line(x, [R * 0.15, R * 0.18, R * 0.34, R * 0.36], 'rgb(220,225,240)', Math.max(2, R * 0.1));
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.26, 'rgb(220,140,50)');
    disc(x, 0, R * 0.02, R * 0.16, 'rgb(250,200,110)');
    disc(x, -R * 0.06, -R * 0.02, R * 0.025, 'rgb(40,30,30)');
    disc(x, R * 0.06, -R * 0.02, R * 0.025, 'rgb(40,30,30)');
    for (let i = 0; i < 4; i++) line(x, [-R * 0.3 + i * R * 0.2, -R * 0.36, -R * 0.3 + i * R * 0.2, R * 0.36], 'rgb(150,155,170)', Math.max(1.5, R * 0.06));
  } else {
    ell(x, 0, 0, R * 0.34, R * 0.22, 'rgba(120,220,140,0.9)');
    disc(x, R * 0.06, -R * 0.02, R * 0.08, 'rgb(50,140,80)');
    for (let i = 0; i < 4; i++) disc(x, -R * 0.2 + i * R * 0.1, R * 0.1 - (i % 2) * R * 0.16, R * 0.03, 'rgb(240,255,240)');
  }
}

const LABELS = ['Zoology', 'Zoo', 'Protozoa'];

export const zoo: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;

  const dawn = smooth((tt - 1.0) / 1.2);
  x.fillStyle = 'rgb(' + Math.round(lerp(16, 120, 0.55 * dawn)) + ',' + Math.round(lerp(22, 170, 0.55 * dawn)) + ',' + Math.round(lerp(36, 220, 0.55 * dawn)) + ')';
  x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgb(150,120,70)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  // animals step out
  const out = smooth((tt - 1.8) / 1.0);
  const gx = lerp(W * 0.8, W * 0.68, out);
  x.fillStyle = 'rgb(240,190,80)';
  x.fillRect(gx - W * 0.05, H * 0.62, W * 0.1, H * 0.1);
  x.fillRect(gx - W * 0.045, H * 0.72, W * 0.015, H * 0.16);
  x.fillRect(gx + W * 0.03, H * 0.72, W * 0.015, H * 0.16);
  x.fillRect(gx + W * 0.025, H * 0.42, W * 0.022, H * 0.22);
  ell(x, gx + W * 0.05, H * 0.42, H * 0.06, H * 0.035, 'rgb(240,190,80)');
  disc(x, gx - W * 0.02, H * 0.66, H * 0.02, 'rgb(170,110,40)');
  disc(x, gx + W * 0.01, H * 0.69, H * 0.018, 'rgb(170,110,40)');
  disc(x, gx + W * 0.055, H * 0.41, H * 0.01, 'rgb(30,30,30)');
  const ex = lerp(W * 0.18, W * 0.3, out);
  ell(x, ex, H * 0.7, W * 0.08, H * 0.12, 'rgb(150,155,170)');
  x.fillStyle = 'rgb(150,155,170)';
  x.fillRect(ex - W * 0.06, H * 0.76, W * 0.025, H * 0.12);
  x.fillRect(ex + W * 0.035, H * 0.76, W * 0.025, H * 0.12);
  disc(x, ex + W * 0.07, H * 0.63, H * 0.08, 'rgb(160,165,180)');
  line(x, [ex + W * 0.1, H * 0.66, ex + W * 0.11, H * 0.78, ex + W * 0.125, H * 0.8], 'rgb(160,165,180)', Math.max(2, H * 0.04));
  disc(x, ex + W * 0.08, H * 0.6, H * 0.012, 'rgb(30,30,30)');
  // bushes in front with blinking eyes
  for (let i = 0; i < 3; i++) {
    const bx = W * (0.18 + i * 0.27);
    ell(x, bx, H * 0.82, W * 0.1, H * 0.14, 'rgb(40,110,60)');
    ell(x, bx + W * 0.05, H * 0.8, W * 0.06, H * 0.11, 'rgb(50,130,70)');
    const blink = Math.sin(tt * 3 + i * 2) > -0.7 ? 1 : 0.2;
    const fade = 1 - out;
    disc(x, bx - W * 0.015, H * 0.79, H * 0.014 * blink, 'rgba(255,240,120,' + fade.toFixed(3) + ')');
    disc(x, bx + W * 0.015, H * 0.79, H * 0.014 * blink, 'rgba(255,240,120,' + fade.toFixed(3) + ')');
  }
  // bird flutters across
  const bk = smooth((tt - 2.2) / 1.8);
  if (tt > 2.2 && tt < 4.2) {
    const bx = lerp(W * 0.05, W * 0.95, bk);
    const by = H * 0.52 + Math.sin(bk * 9) * H * 0.04;
    const flap = Math.sin(tt * 30) * H * 0.04;
    disc(x, bx, by, H * 0.03, 'rgb(80,170,240)');
    line(x, [bx - W * 0.03, by - flap, bx, by, bx + W * 0.03, by - flap], 'rgb(80,170,240)', Math.max(2, H * 0.02));
  }
  // separate leaf dots burst from the bushes
  if (tt > 1.8 && tt < 4.2) {
    for (let i = 0; i < 18; i++) {
      const k = ((tt - 1.8) * 0.9 + rnd(i, 1)) % 1;
      const bx = W * (0.18 + (i % 3) * 0.27);
      const a = -Math.PI * (0.15 + 0.7 * rnd(i, 2));
      disc(x, bx + Math.cos(a) * W * 0.12 * k, H * 0.72 + Math.sin(a) * H * 0.22 * k + k * k * H * 0.1, dot(S), 'rgba(110,210,110,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
