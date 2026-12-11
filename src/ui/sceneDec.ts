/* Dec (ten) — a ~7s story scene: separate dots light up one at a time in the dark, counting
   up in two rows of five, all ten leap together into one bright bar, the bar rolls into a
   ten-sided gem and a medal, then three pictograms (decagon, decathlon, December) snap
   together. No numerals. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeBack, easeOut, lerp, loopVeil, payoff, smooth, star, storyScale, twinkle } from './sceneStory';

function polygon(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, n: number, rot: number): void {
  x.beginPath();
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * TAU;
    if (k === 0) x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  x.closePath();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    x.fillStyle = 'rgb(255,210,90)';
    polygon(x, 0, 0, R * 0.7, 10, -Math.PI / 2);
    x.fill();
    x.fillStyle = 'rgb(255,240,170)';
    polygon(x, 0, 0, R * 0.4, 10, -Math.PI / 2);
    x.fill();
  } else if (kind === 1) {
    // decathlon: a medal on a ribbon
    x.fillStyle = 'rgb(255,120,110)';
    x.beginPath();
    x.moveTo(-R * 0.4, -R * 0.65);
    x.lineTo(-R * 0.05, -R * 0.1);
    x.lineTo(-R * 0.25, -R * 0.1);
    x.lineTo(-R * 0.6, -R * 0.65);
    x.fill();
    x.beginPath();
    x.moveTo(R * 0.4, -R * 0.65);
    x.lineTo(R * 0.05, -R * 0.1);
    x.lineTo(R * 0.25, -R * 0.1);
    x.lineTo(R * 0.6, -R * 0.65);
    x.fill();
    disc(x, 0, R * 0.25, R * 0.38, 'rgb(255,210,90)');
    disc(x, 0, R * 0.25, R * 0.24, 'rgb(255,236,150)');
  } else {
    // December: a calendar page with a snowflake
    x.fillStyle = 'rgb(250,250,255)';
    rr(x, -R * 0.62, -R * 0.55, R * 1.24, R * 1.15, R * 0.1);
    x.fill();
    x.fillStyle = 'rgb(240,90,100)';
    rr(x, -R * 0.62, -R * 0.55, R * 1.24, R * 0.3, R * 0.1);
    x.fill();
    x.strokeStyle = 'rgb(100,170,250)';
    x.lineWidth = R * 0.08;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      x.beginPath();
      x.moveTo(Math.cos(a) * R * 0.3, R * 0.15 + Math.sin(a) * R * 0.3);
      x.lineTo(-Math.cos(a) * R * 0.3, R * 0.15 - Math.sin(a) * R * 0.3);
      x.stroke();
    }
  }
}

const LABELS = ['Decagon', 'Decathlon', 'December'];

export const dec: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '45,212,191';
  const dim = smooth((tt - 2.4) / 0.8);
  x.fillStyle = 'rgb(' + Math.round(lerp(8, 18, dim)) + ',' + Math.round(lerp(12, 48, dim)) + ',' + Math.round(lerp(22, 62, dim)) + ')';
  x.fillRect(0, 0, W, H);

  /* ten separate dots light up one at a time: two rows of five */
  const gap = Math.min(W * 0.075, 20 * S);
  const left = W * 0.5 - gap * 2;
  const merge = easeBack((tt - 2.75) / 0.5);
  const barX = W * 0.5;
  const barY = H * 0.5;
  const barW = gap * 4.6;
  const barH = 13 * S;
  for (let i = 0; i < 10; i++) {
    const t0 = 0.3 + i * 0.2;
    const k = smooth((tt - t0) / 0.18);
    if (k <= 0.01) continue;
    const row = i < 5 ? 0 : 1;
    const dx = left + (i % 5) * gap;
    const dy = H * 0.34 + row * gap * 1.1 + (((i * 7) % 5) - 2) * gap * 0.12;
    const tx = barX - barW / 2 + (i + 0.5) * (barW / 10);
    const leap = easeOut((tt - 2.6) / 0.5);
    const px = lerp(dx, tx, leap);
    const py = lerp(dy, barY, leap) - Math.sin(leap * Math.PI) * 14 * S;
    const pulse = tt - t0 < 0.4 ? 1 + 0.6 * (1 - (tt - t0) / 0.4) : 1;
    glow(x, px, py, 11 * S * pulse, col, 0.5 * k * (1 - dim * 0.4));
    disc(x, px, py, 2.2 * S * k * (leap < 1 ? 1 : 0.6), 'rgb(240,255,248)');
  }

  /* all ten snap into one bright bar made of ten blocks */
  if (merge > 0.01) {
    x.save();
    x.globalAlpha = Math.min(1, merge);
    for (let i = 0; i < 10; i++) {
      x.fillStyle = i % 2 ? 'rgb(90,230,200)' : 'rgb(60,200,180)';
      x.fillRect(barX - barW / 2 + i * (barW / 10) + 0.5, barY - barH / 2, barW / 10 - 1, barH);
    }
    x.restore();
    glow(x, barX, barY, barW * 0.6, col, 0.3 * Math.min(1, merge));
  }

  /* the bar's glow resolves a ten-sided gem and a medal beneath it */
  const gem = easeBack((tt - 3.4) / 0.5);
  if (gem > 0.01) {
    x.save();
    x.translate(barX - gap * 1.6, H * 0.8);
    x.scale(gem, gem);
    x.fillStyle = 'rgb(255,210,90)';
    polygon(x, 0, 0, 11 * S, 10, -Math.PI / 2);
    x.fill();
    x.fillStyle = 'rgb(255,240,170)';
    polygon(x, 0, 0, 6 * S, 10, -Math.PI / 2);
    x.fill();
    x.restore();
    x.save();
    x.translate(barX + gap * 1.6, H * 0.8);
    x.scale(gem, gem);
    disc(x, 0, 0, 10 * S, 'rgb(255,210,90)');
    disc(x, 0, 0, 6 * S, 'rgb(255,236,150)');
    x.restore();
  }
  if (tt > 4.0) star(x, barX + barW / 2, barY - 8 * S, 7 * S, twinkle((tt - 4.0) * 4, 8));

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.19, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
