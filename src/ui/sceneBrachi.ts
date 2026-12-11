/* Brachi (arm) — a ~7s story scene: a row of rings hangs in the dark, then a little climber
   swings hand over hand along them while separate leaves drift down; then three pictograms
   (brachial, brachiate, brachiosaurus) snap together. No words unless opts.reveal; reduced
   motion is one calm frame. */

import { TAU, disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function flex(x: CanvasRenderingContext2D, R: number): void {
  x.strokeStyle = 'rgb(250,190,150)';
  x.lineCap = 'round';
  x.lineWidth = R * 0.3;
  x.beginPath();
  x.moveTo(-R * 0.55, R * 0.35);
  x.lineTo(R * 0.15, R * 0.35);
  x.lineTo(R * 0.25, -R * 0.4);
  x.stroke();
  disc(x, -R * 0.12, R * 0.18, R * 0.24, 'rgb(250,190,150)');
  x.lineCap = 'butt';
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) flex(x, R);
  else if (kind === 1) {
    x.fillStyle = 'rgb(170,120,80)';
    x.fillRect(-R * 0.6, -R * 0.55, R * 1.2, R * 0.1);
    x.strokeStyle = 'rgb(170,120,80)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.5);
    x.lineTo(0, -R * 0.05);
    x.stroke();
    disc(x, 0, R * 0.1, R * 0.22, 'rgb(170,120,80)');
    disc(x, 0, R * 0.42, R * 0.18, 'rgb(170,120,80)');
  } else {
    x.fillStyle = 'rgb(130,200,140)';
    x.beginPath();
    x.ellipse(R * 0.1, R * 0.25, R * 0.45, R * 0.25, 0, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgb(130,200,140)';
    x.lineWidth = R * 0.16;
    x.beginPath();
    x.moveTo(-R * 0.2, R * 0.15);
    x.quadraticCurveTo(-R * 0.35, -R * 0.4, -R * 0.15, -R * 0.55);
    x.stroke();
    disc(x, -R * 0.08, -R * 0.58, R * 0.12, 'rgb(130,200,140)');
  }
}

const LABELS = ['Brachial', 'Brachiate', 'Brachiosaurus'];

export const brachi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,18,16)';
  x.fillRect(0, 0, W, H);
  const barY = H * 0.5;
  const n = 5;
  const gap = W / (n + 1);
  const rs = Math.max(4, H * 0.06);
  const a = smooth(tt / 0.6);
  x.fillStyle = 'rgba(120,90,60,' + a.toFixed(3) + ')';
  x.fillRect(0, barY - H * 0.12, W, H * 0.04);
  for (let k = 0; k < n; k++) {
    x.strokeStyle = 'rgba(200,200,215,' + a.toFixed(3) + ')';
    x.lineWidth = Math.max(2, 2 * S);
    x.beginPath();
    x.moveTo(gap * (k + 1), barY - H * 0.08);
    x.lineTo(gap * (k + 1), barY - rs);
    x.stroke();
    x.beginPath();
    x.arc(gap * (k + 1), barY, rs, 0, TAU);
    x.stroke();
  }
  // the climber swings from ring to ring
  const prog = Math.max(0, Math.min(n - 1, (tt - 0.8) / 0.75));
  const i0 = Math.floor(prog);
  const f = smooth(prog - i0);
  const hx = gap * (i0 + 1) + f * gap;
  const sw = Math.sin(f * Math.PI) * 0.6;
  const bodyX = lerp(gap * (i0 + 1), hx, 0.5);
  const bodyY = barY + H * 0.24 - Math.sin(f * Math.PI) * H * 0.04;
  if (tt > 0.6) {
    x.strokeStyle = 'rgb(170,120,80)';
    x.lineWidth = Math.max(3, H * 0.05);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(gap * (i0 + 1), barY);
    x.lineTo(bodyX, bodyY - H * 0.1);
    x.lineTo(bodyX + Math.sin(sw) * gap * 0.5 + gap * 0.25 * f, barY + (1 - f) * H * 0.15);
    x.stroke();
    x.lineCap = 'butt';
    disc(x, bodyX, bodyY, H * 0.1, 'rgb(170,120,80)');
    disc(x, bodyX, bodyY + H * 0.17, H * 0.085, 'rgb(170,120,80)');
    disc(x, bodyX + H * 0.03, bodyY - H * 0.02, H * 0.02, 'rgb(250,230,200)');
  }
  // leaves drift down: separate dots
  for (let i = 0; i < 14; i++) {
    const st = 0.9 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 1.5;
    if (u < 0 || u > 1) continue;
    const px = rnd(i, 2) * W + Math.sin(u * 6 + i) * 6;
    const py = lerp(barY - H * 0.08, H * 1.02, u);
    disc(x, px, py, dot(S), 'rgba(140,210,120,' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
