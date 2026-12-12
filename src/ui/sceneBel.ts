/* Bel (war) — a ~7s story scene: two little snow forts face each other across a snowy field, something glinting behind one; snowballs fly back and forth in a big snowy battle with bursts of separate snow dots, then both kids pop up laughing and wave a white flag of peace; then three pictograms (Rebel, Belligerent, Bellicose) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    line(x, [-R * 0.16, R * 0.34, -R * 0.16, -R * 0.32], 'rgb(200,205,220)', Math.max(1.5, R * 0.06));
    x.fillStyle = 'rgb(240,110,90)';
    x.beginPath();
    x.moveTo(-R * 0.16, -R * 0.32);
    x.lineTo(R * 0.3, -R * 0.2);
    x.lineTo(-R * 0.16, -R * 0.06);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    disc(x, -R * 0.16, 0, R * 0.12, 'rgb(240,245,255)');
    disc(x, R * 0.16, 0, R * 0.12, 'rgb(240,245,255)');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      line(x, [Math.cos(a) * R * 0.06, -R * 0.2 + Math.sin(a) * R * 0.06, Math.cos(a) * R * 0.14, -R * 0.2 + Math.sin(a) * R * 0.14], 'rgb(250,200,60)', Math.max(1, R * 0.04));
    }
  } else {
    disc(x, 0, 0, R * 0.3, 'rgb(250,150,90)');
    line(x, [-R * 0.18, -R * 0.14, -R * 0.04, -R * 0.06], 'rgb(60,30,30)', Math.max(1.5, R * 0.05));
    line(x, [R * 0.18, -R * 0.14, R * 0.04, -R * 0.06], 'rgb(60,30,30)', Math.max(1.5, R * 0.05));
    x.strokeStyle = 'rgb(60,30,30)';
    x.lineWidth = Math.max(1.5, R * 0.05);
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.1, Math.PI + 0.4, -0.4);
    x.stroke();
  }
}

const LABELS = ['Rebel', 'Belligerent', 'Bellicose'];

export const bel: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,36,60)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(225,235,250)';
  x.fillRect(0, H * 0.78, W, H * 0.22);
  // two snow forts
  for (const fx of [W * 0.18, W * 0.82]) {
    x.fillStyle = 'rgb(240,245,255)';
    x.fillRect(fx - W * 0.09, H * 0.62, W * 0.18, H * 0.18);
    for (let i = 0; i < 3; i++) x.fillRect(fx - W * 0.09 + i * W * 0.07, H * 0.57, W * 0.04, H * 0.06);
  }
  const peace = smooth((tt - 3.0) / 0.5);
  // kids peek, then pop up laughing
  const kc = ['rgb(240,110,100)', 'rgb(110,170,240)'];
  for (let s = 0; s < 2; s++) {
    const kx = s ? W * 0.82 : W * 0.18;
    const pop = Math.max(Math.abs(Math.sin(tt * 3 + s * 1.6)) * (tt > 0.8 && tt < 3.0 ? 1 : 0), peace);
    const ky = H * (0.62 - 0.1 * pop);
    disc(x, kx, ky, H * 0.05, 'rgb(240,200,160)');
    x.fillStyle = kc[s] ?? 'rgb(240,110,100)';
    x.fillRect(kx - H * 0.05, ky - H * 0.07, H * 0.1, H * 0.03);
  }
  // snowballs fly back and forth
  if (tt > 0.9 && tt < 3.0) {
    for (let i = 0; i < 4; i++) {
      const k = ((tt - 0.9) * 0.9 + i * 0.25) % 1;
      const fromL = i % 2 === 0;
      const sx = fromL ? W * 0.24 : W * 0.76;
      const ex = fromL ? W * 0.76 : W * 0.24;
      disc(x, lerp(sx, ex, k), H * 0.56 - Math.sin(Math.PI * k) * H * 0.14, H * 0.03, 'rgb(250,252,255)');
    }
  }
  // white flag of peace
  if (peace > 0) {
    const fx = W * 0.5;
    line(x, [fx, H * 0.8, fx, H * 0.8 - H * 0.3 * peace], 'rgb(150,110,70)', Math.max(2, H * 0.02));
    x.fillStyle = 'rgb(250,250,250)';
    const wv = Math.sin(tt * 6) * H * 0.02;
    x.beginPath();
    x.moveTo(fx, H * 0.8 - H * 0.3 * peace);
    x.lineTo(fx + W * 0.08 * peace, H * 0.8 - H * 0.27 * peace + wv);
    x.lineTo(fx, H * 0.8 - H * 0.2 * peace);
    x.closePath();
    x.fill();
  }
  if (tt < 0.9) disc(x, W * 0.82, H * 0.56, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate snow dots burst where snowballs land
  if (tt > 1.2 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.2) * 1.1 + rnd(i, 1)) % 1;
      const a = -Math.PI * rnd(i, 2);
      const ox = i % 2 ? W * 0.76 : W * 0.24;
      disc(x, ox + Math.cos(a) * W * 0.08 * k, H * 0.6 + Math.sin(a) * H * 0.18 * k + k * k * H * 0.12, dot(S), 'rgba(250,252,255,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
