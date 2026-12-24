/* Punct (point) — a ~7s story scene: a round balloon bobs in the dark, a tiny sharp tip creeps
   toward it, touches — pop! — and separate bits of confetti burst out and flutter down; then
   three pictograms (puncture, punctual, punctuation) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { TAU, disc, glow, p0, p1, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.45, 'rgb(60,60,70)');
    disc(x, 0, 0, R * 0.25, 'rgb(150,150,165)');
    x.fillStyle = 'rgb(255,210,90)';
    x.beginPath();
    x.moveTo(R * 0.2, -R * 0.55);
    x.lineTo(R * 0.32, -R * 0.3);
    x.lineTo(R * 0.55, -R * 0.38);
    x.lineTo(R * 0.38, -R * 0.18);
    x.fill();
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.5, 'rgb(240,240,250)');
    x.strokeStyle = 'rgb(40,50,80)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, -R * 0.32);
    x.moveTo(0, 0);
    x.lineTo(R * 0.22, R * 0.1);
    x.stroke();
  } else {
    disc(x, -R * 0.3, R * 0.25, R * 0.12, 'rgb(250,250,255)');
    disc(x, R * 0.2, R * 0.2, R * 0.12, 'rgb(250,250,255)');
    x.fillStyle = 'rgb(250,250,255)';
    x.beginPath();
    x.moveTo(R * 0.28, R * 0.25);
    x.quadraticCurveTo(R * 0.3, R * 0.45, R * 0.12, R * 0.55);
    x.lineTo(R * 0.15, R * 0.3);
    x.fill();
    x.fillRect(-R * 0.05, -R * 0.5, R * 0.1, R * 0.55);
  }
}

const LABELS = ['Puncture', 'Punctual', 'Punctuation'];

export const punct: SceneFn = (x, W, H, t, pal, opts) => {
  const tt = opts?.still === true ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const hot = p0(pal);
  const cool = p1(pal);
  x.fillStyle = 'rgba(7,6,15,0.92)';
  x.fillRect(0, 0, W, H);
  glow(x, W * 0.55, H * 0.55, H * 0.35, hot, 0.08);
  const bx = W * 0.55;
  const by = H * 0.55 + Math.sin(tt * 2) * H * 0.03;
  const br = H * 0.26;
  const popped = tt > 2.0;
  if (!popped) {
    glow(x, bx, by, br * 1.4, hot, 0.28);
    x.fillStyle = `rgb(${hot})`;
    x.beginPath();
    x.ellipse(bx, by, br * 0.85, br, 0, 0, TAU);
    x.fill();
    disc(x, bx - br * 0.3, by - br * 0.4, br * 0.15, 'rgba(255,220,230,0.8)');
    x.strokeStyle = 'rgb(200,200,215)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(bx, by + br);
    x.quadraticCurveTo(bx - 8, by + br * 1.5, bx, H);
    x.stroke();
  }
  if (popped) {
    x.strokeStyle = 'rgb(200,200,215)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(bx, by + br * 0.8);
    x.quadraticCurveTo(bx - 8, by + br * 1.4, bx, H);
    x.stroke();
    x.fillStyle = `rgb(${hot})`;
    x.beginPath();
    x.moveTo(bx - br * 0.2, by + br * 0.7);
    x.lineTo(bx + br * 0.15, by + br * 0.6);
    x.lineTo(bx + br * 0.05, by + br * 0.85);
    x.closePath();
    x.fill();
  }
  // the pin creeps in from the left
  const pk = smooth((tt - 0.6) / 1.4);
  const tipX = lerp(-W * 0.05, bx - br * 0.85, pk);
  if (tt < 2.4) {
    x.strokeStyle = 'rgb(200,200,215)';
    x.lineWidth = Math.max(2, H * 0.015);
    x.beginPath();
    x.moveTo(tipX - H * 0.35, by);
    x.lineTo(tipX, by);
    x.stroke();
    disc(x, tipX - H * 0.35, by, H * 0.045, `rgb(${cool})`);
  }
  // pop: separate confetti bits burst and flutter
  const u = (tt - 2.0) / 2.2;
  if (u > 0 && u < 1) {
    if (u < 0.1) glow(x, bx, by, br * 1.5, cool, 0.75 * (1 - u * 10));
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU + rnd(i, 1) * 0.3;
      const r = br * (0.35 + Math.min(1, u * 3) * (1.2 + rnd(i, 2) * 0.8));
      const col = i % 2 ? hot : cool;
      const size = dot(S) * (1 + (i % 3) * 0.15);
      disc(
        x,
        bx + Math.cos(a) * r + Math.sin(u * 8 + i) * 4,
        by + Math.sin(a) * r * 0.8 + u * u * H * 0.4,
        size,
        `rgba(${col},${(1 - u * 0.65).toFixed(3)})`,
      );
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, opts?.still === true);
};
