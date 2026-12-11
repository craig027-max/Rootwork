/* Sub (under) — a ~7s story scene: in the dark a faint glow sits just below a wavy line,
   the sea lights up, a submarine slides in beneath the waves while a boat rides on top,
   separate bubbles rise, a fish swims under it, then three pictograms (submarine, subway,
   submerge) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

function sub(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(255,200,60)';
  x.beginPath();
  x.ellipse(px, py, s * 1.5, s * 0.6, 0, 0, 6.2831853);
  x.fill();
  rr(x, px - s * 0.3, py - s * 1.05, s * 0.55, s * 0.55, s * 0.1);
  x.fill();
  x.fillRect(px + s * 0.1, py - s * 1.4, s * 0.12, s * 0.4);
  x.fillRect(px + s * 0.1, py - s * 1.4, s * 0.45, s * 0.12);
  disc(x, px - s * 0.7, py, s * 0.2, 'rgb(150,230,255)');
  disc(x, px - s * 0.2, py, s * 0.2, 'rgb(150,230,255)');
  disc(x, px + s * 0.3, py, s * 0.2, 'rgb(150,230,255)');
  x.fillStyle = 'rgb(240,170,40)';
  x.beginPath();
  x.moveTo(px + s * 1.4, py);
  x.lineTo(px + s * 2.0, py - s * 0.45);
  x.lineTo(px + s * 2.0, py + s * 0.45);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    sub(x, -R * 0.15, R * 0.1, R * 0.32);
  } else if (kind === 1) {
    // subway: a train in a tunnel under a street line
    x.fillStyle = 'rgb(200,210,225)';
    x.fillRect(-R * 0.75, -R * 0.5, R * 1.5, R * 0.12);
    x.fillStyle = 'rgb(60,70,100)';
    rr(x, -R * 0.75, -R * 0.3, R * 1.5, R * 0.9, R * 0.15);
    x.fill();
    x.fillStyle = 'rgb(255,140,110)';
    rr(x, -R * 0.55, -R * 0.0, R * 1.1, R * 0.4, R * 0.08);
    x.fill();
    for (let k = -1; k <= 1; k++) x.fillRect(k * R * 0.33 - R * 0.1, R * 0.08, R * 0.2, R * 0.14);
  } else {
    // submerge: a ball sinking under a wave with bubbles
    x.strokeStyle = 'rgb(150,220,255)';
    x.lineWidth = R * 0.12;
    x.beginPath();
    for (let k = 0; k <= 8; k++) {
      const xx = -R * 0.7 + k * R * 0.175;
      const y = -R * 0.2 + Math.sin(k * 1.6) * R * 0.08;
      if (k === 0) x.moveTo(xx, y);
      else x.lineTo(xx, y);
    }
    x.stroke();
    disc(x, 0, R * 0.3, R * 0.26, 'rgb(255,120,100)');
    disc(x, R * 0.35, R * 0.0, R * 0.06, 'rgb(220,245,255)');
    disc(x, R * 0.45, -R * 0.0 + R * 0.25, R * 0.05, 'rgb(220,245,255)');
  }
}

const LABELS = ['Submarine', 'Subway', 'Submerge'];

export const subScene: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '45,212,191';
  const lit = smooth((tt - 0.9) / 1.0);
  const surfY = H * 0.36;
  const wave = (px: number): number => surfY + Math.sin(px * 0.05 + tt * 2.4) * 2.4 * S + Math.sin(px * 0.13 - tt * 1.7) * 1.2 * S;

  /* sky above, sea below; both start black */
  x.fillStyle = 'rgb(' + Math.round(lerp(6, 120, lit)) + ',' + Math.round(lerp(10, 200, lit)) + ',' + Math.round(lerp(22, 240, lit)) + ')';
  x.fillRect(0, 0, W, surfY + 2);
  const sea = x.createLinearGradient(0, surfY, 0, H);
  sea.addColorStop(0, 'rgb(' + Math.round(lerp(8, 30, lit)) + ',' + Math.round(lerp(26, 130, lit)) + ',' + Math.round(lerp(44, 190, lit)) + ')');
  sea.addColorStop(1, 'rgb(' + Math.round(lerp(4, 8, lit)) + ',' + Math.round(lerp(12, 40, lit)) + ',' + Math.round(lerp(26, 90, lit)) + ')');
  x.fillStyle = sea;
  x.beginPath();
  x.moveTo(0, H);
  for (let px = 0; px <= W + 5; px += 5) x.lineTo(px, wave(px));
  x.lineTo(W, H);
  x.closePath();
  x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.6)';
  x.lineWidth = Math.max(1, S);
  x.beginPath();
  for (let px = 0; px <= W + 5; px += 5) {
    if (px === 0) x.moveTo(px, wave(px));
    else x.lineTo(px, wave(px));
  }
  x.stroke();

  /* mystery: one faint glow just under the line */
  const myst = 1 - smooth((tt - 1.4) / 0.6);
  if (myst > 0.01) glow(x, W * 0.5, surfY + 14 * S, 22 * S + 4 * S * Math.sin(tt * 4), col, 0.55 * myst);

  /* boat on top */
  const boat = smooth((tt - 1.3) / 0.5);
  if (boat > 0.01) {
    const bx = lerp(W * 0.9, W * 0.3, smooth((tt - 1.3) / 2.6));
    const by = wave(bx);
    x.save();
    x.globalAlpha = boat;
    x.fillStyle = 'rgb(230,70,70)';
    x.beginPath();
    x.moveTo(bx - 14 * S, by - 4 * S);
    x.lineTo(bx + 14 * S, by - 4 * S);
    x.lineTo(bx + 9 * S, by + 3 * S);
    x.lineTo(bx - 9 * S, by + 3 * S);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(255,255,255)';
    x.beginPath();
    x.moveTo(bx, by - 5 * S);
    x.lineTo(bx, by - 20 * S);
    x.lineTo(bx + 11 * S, by - 5 * S);
    x.closePath();
    x.fill();
    x.restore();
  }

  /* submarine glides in beneath it */
  const sIn = easeOut((tt - 1.8) / 1.4);
  if (sIn > 0.01) {
    const sx = lerp(-W * 0.2, W * 0.58, sIn);
    const sy = surfY + (H - surfY) * 0.5 + Math.sin(tt * 2.2) * 2 * S;
    sub(x, sx, sy, 9 * S);
    // separate bubbles rise from it
    for (let k = 0; k < 10; k++) {
      const age = (tt * 1.1 + k / 10) % 1;
      const bx = sx - 18 * S - age * 14 * S + Math.sin(age * 9 + k) * 2.5 * S;
      const by = sy - age * (sy - surfY);
      x.strokeStyle = 'rgba(230,250,255,0.9)';
      x.lineWidth = Math.max(0.8, 0.8 * S);
      x.beginPath();
      x.arc(bx, by, (1 + 1.4 * rnd(k, 1)) * S, 0, 6.2831853);
      x.stroke();
    }
    // a fish swims along beneath
    const fx = lerp(W * 1.0, W * 0.2, smooth((tt - 2.4) / 2.2));
    const fy = H * 0.86;
    x.fillStyle = 'rgb(255,150,60)';
    x.beginPath();
    x.ellipse(fx, fy, 6 * S, 3.4 * S, 0, 0, 6.2831853);
    x.fill();
    x.beginPath();
    x.moveTo(fx + 5 * S, fy);
    x.lineTo(fx + 10 * S, fy - 3.5 * S);
    x.lineTo(fx + 10 * S, fy + 3.5 * S);
    x.closePath();
    x.fill();
  }
  if (tt > 3.9) star(x, W * 0.5, surfY + 4 * S, 6 * S, twinkle((tt - 3.9) * 4, 8));

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.2, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
