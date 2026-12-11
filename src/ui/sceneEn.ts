/* En (into) — a ~7s story scene: a firefly blinks in the dark beside an open glass jar; it drifts closer and flies into the jar, the lid screws on, and its glow swells to fill the jar while separate light specks twinkle inside; then three pictograms (Enrich, Enlarge, Enclose) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let k = 0; k < 4; k++) {
      x.fillStyle = 'rgb(250,200,70)';
      x.beginPath();
      x.ellipse(0, R * 0.4 - k * R * 0.22, R * 0.38, R * 0.12, 0, 0, Math.PI * 2);
      x.fill();
    }
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.8, R * 0.1);
    x.beginPath();
    x.arc(-R * 0.08, -R * 0.08, R * 0.32, 0, Math.PI * 2);
    x.moveTo(R * 0.15, R * 0.15);
    x.lineTo(R * 0.5, R * 0.5);
    x.stroke();
    x.strokeStyle = 'rgb(140,230,160)';
    x.beginPath();
    x.moveTo(-R * 0.25, -R * 0.08);
    x.lineTo(R * 0.09, -R * 0.08);
    x.moveTo(-R * 0.08, -R * 0.25);
    x.lineTo(-R * 0.08, R * 0.09);
    x.stroke();
  } else {
    x.strokeStyle = 'rgb(200,160,110)';
    x.lineWidth = Math.max(1.8, R * 0.1);
    x.beginPath();
    x.arc(0, 0, R * 0.5, 0, Math.PI * 2);
    x.stroke();
    disc(x, 0, 0, R * 0.16, 'rgb(250,240,140)');
  }
}

const LABELS = ['Enrich', 'Enlarge', 'Enclose'];

export const enPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,12,22)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const jx = W * 0.6;
  const jw = W * 0.14;
  const jh = H * 0.42;
  const jt = floor - jh;
  const glow = smooth((tt - 2.6) / 1.0);
  if (glow > 0.01) {
    x.fillStyle = 'rgba(240,250,140,' + (0.35 * glow).toFixed(3) + ')';
    x.fillRect(jx - jw / 2, jt, jw, jh);
    x.fillStyle = 'rgba(240,250,140,' + (0.12 * glow).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(jx, floor - jh / 2, jw * 1.2, jh * 0.8, 0, 0, Math.PI * 2);
    x.fill();
  }
  // the firefly drifts in a loop, then into the jar
  const go = smooth((tt - 0.8) / 1.4);
  const bx0 = W * 0.2 + Math.sin(tt * 2) * W * 0.04;
  const by0 = H * 0.6 + Math.cos(tt * 2.6) * H * 0.06;
  const bx = lerp(bx0, jx, go);
  const by = lerp(by0, floor - jh * 0.45, go) - Math.sin(go * Math.PI) * H * 0.12;
  const blink = 0.6 + 0.4 * Math.sin(tt * 8);
  disc(x, bx, by, H * (0.04 + 0.03 * glow), 'rgba(240,250,140,' + (still ? 1 : blink).toFixed(3) + ')');
  disc(x, bx, by, H * 0.02, 'rgb(255,255,220)');
  // the jar
  x.strokeStyle = 'rgba(210,225,245,0.9)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.rect(jx - jw / 2, jt, jw, jh);
  x.stroke();
  // the lid comes down and screws on
  const lid = smooth((tt - 2.2) / 0.4);
  x.fillStyle = 'rgb(200,120,70)';
  x.fillRect(jx - jw * 0.58 + (1 - lid) * W * 0.12, jt - H * 0.06 - (1 - lid) * H * 0.04, jw * 1.16, H * 0.06);
  // twinkles inside the glowing jar: separate dots
  for (let i = 0; i < 44; i++) {
    const st = 2.6 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const sx = jx - jw * 0.4 + rnd(i, 2) * jw * 0.8;
    const sy = jt + jh * (0.1 + rnd(i, 3) * 0.8) - u * H * 0.04;
    disc(x, sx, sy, dot(S), 'rgba(255,255,200,' + Math.sin(u * Math.PI).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
