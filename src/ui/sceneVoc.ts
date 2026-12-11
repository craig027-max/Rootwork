/* Voc (voice / call) — a ~7s story scene: two hills with a kid on each, far apart; the left kid cups their hands and calls, sound bubbles float across the valley as separate dots, and the kid on the far hill turns, waves back and calls in return; then three pictograms (Vocal, Vocabulary, Provoke) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,110,120)';
    x.beginPath();
    x.ellipse(0, R * 0.02, R * 0.42, R * 0.3, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgb(80,30,40)';
    x.beginPath();
    x.ellipse(0, R * 0.04, R * 0.3, R * 0.16, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgb(250,250,250)';
    x.fillRect(-R * 0.22, -R * 0.12, R * 0.44, R * 0.07);
  } else if (kind === 1) {
    const cols = ['rgb(230,90,90)', 'rgb(90,150,230)', 'rgb(120,200,120)'];
    for (let k = 0; k < 3; k++) {
      x.fillStyle = cols[k] ?? 'rgb(200,200,210)';
      x.fillRect(-R * 0.45 + k * R * 0.04, R * 0.3 - (k + 1) * R * 0.24, R * 0.86, R * 0.2);
    }
  } else {
    x.fillStyle = 'rgb(250,210,80)';
    x.beginPath();
    x.moveTo(R * 0.12, -R * 0.5);
    x.lineTo(-R * 0.25, R * 0.05);
    x.lineTo(-R * 0.02, R * 0.05);
    x.lineTo(-R * 0.14, R * 0.5);
    x.lineTo(R * 0.28, -R * 0.08);
    x.lineTo(R * 0.04, -R * 0.08);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Vocal', 'Vocabulary', 'Provoke'];

export const voc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,32)';
  x.fillRect(0, 0, W, H);

  const base = H * 0.95;
  x.fillStyle = 'rgb(45,80,55)';
  x.beginPath();
  x.ellipse(W * 0.1, base + H * 0.1, W * 0.2, H * 0.4, 0, Math.PI, 0);
  x.fill();
  x.beginPath();
  x.ellipse(W * 0.9, base + H * 0.1, W * 0.2, H * 0.4, 0, Math.PI, 0);
  x.fill();
  const top = base - H * 0.3;
  const call = smooth((tt - 0.6) / 0.3);
  kid(x, W * 0.08, top + H * 0.02, H * 0.4, 'rgb(240,140,90)', 0.5);
  x.fillStyle = 'rgb(250,200,150)';
  x.fillRect(W * 0.08 + H * 0.06, top - H * 0.32, H * 0.06 * call, H * 0.06);
  const turn = smooth((tt - 2.6) / 0.3);
  kid(x, W * 0.92, top + H * 0.02, H * 0.4, 'rgb(120,170,240)', turn);
  if (turn > 0) {
    const wave = still ? 0.5 : 0.5 + 0.5 * Math.sin(tt * 10);
    x.strokeStyle = 'rgb(250,200,150)';
    x.lineWidth = Math.max(2, H * 0.03);
    x.beginPath();
    x.moveTo(W * 0.92 - H * 0.05, top - H * 0.22);
    x.lineTo(W * 0.92 - H * 0.1 - wave * H * 0.04, top - H * 0.34);
    x.stroke();
  }
  // sound bubbles: separate dots crossing the valley, then a reply coming back
  for (let i = 0; i < 70; i++) {
    const back = i % 3 === 0;
    const st = back ? 3.0 + rnd(i, 1) * 1.2 : 0.8 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 1.3;
    if (u < 0 || u > 1) continue;
    const fx = back ? lerp(W * 0.86, W * 0.14, u) : lerp(W * 0.14, W * 0.86, u);
    const fy = top - H * 0.24 + Math.sin(u * Math.PI) * H * 0.18 + (rnd(i, 2) - 0.5) * H * 0.16;
    disc(x, fx, fy, dot(S), back ? 'rgba(140,200,250,0.9)' : 'rgba(250,210,120,0.9)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
