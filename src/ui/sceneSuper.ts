/* Super (above) — a ~7s story scene: a tiny figure stands on a dark rooftop; a gust lifts its
   cape, it crouches and launches straight up past the rooftops and through a layer of clouds,
   trailing separate sparkles, and hovers high above everything, then three pictograms
   (superhero, superior, supervise) snap together. No words unless opts.reveal. */

import { TAU, cloud, disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function flyer(x: CanvasRenderingContext2D, px: number, py: number, s: number, cape: number): void {
  x.fillStyle = 'rgb(230,60,70)';
  x.beginPath();
  x.moveTo(px - s * 0.12, py - s * 0.45);
  x.lineTo(px + s * 0.12, py - s * 0.45);
  x.lineTo(px + s * (0.25 + cape * 0.2), py + s * (0.35 + cape * 0.3));
  x.lineTo(px - s * (0.25 + cape * 0.2), py + s * (0.35 + cape * 0.3));
  x.fill();
  x.fillStyle = 'rgb(80,140,255)';
  x.fillRect(px - s * 0.12, py - s * 0.45, s * 0.24, s * 0.65);
  disc(x, px, py - s * 0.62, s * 0.17, 'rgb(250,210,170)');
  disc(x, px, py - s * 0.25, s * 0.07, 'rgb(255,214,90)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    flyer(x, 0, R * 0.1, R * 0.9, 1);
  } else if (kind === 1) {
    // superior: the top step of a podium with a star
    x.fillStyle = 'rgb(160,170,190)';
    x.fillRect(-R * 0.65, R * 0.1, R * 0.4, R * 0.45);
    x.fillRect(R * 0.25, R * 0.25, R * 0.4, R * 0.3);
    x.fillStyle = 'rgb(255,214,90)';
    x.fillRect(-R * 0.22, -R * 0.15, R * 0.44, R * 0.7);
    disc(x, 0, -R * 0.42, R * 0.13, 'rgb(255,240,160)');
  } else {
    // supervise: an eye watching over small figures
    x.fillStyle = 'rgb(230,236,250)';
    x.beginPath();
    x.ellipse(0, -R * 0.25, R * 0.45, R * 0.22, 0, 0, TAU);
    x.fill();
    disc(x, 0, -R * 0.25, R * 0.13, 'rgb(80,140,255)');
    for (let k = -1; k <= 1; k++) disc(x, k * R * 0.35, R * 0.4, R * 0.12, 'rgb(255,190,120)');
  }
}

const LABELS = ['Superhero', 'Superior', 'Supervise'];

export const sup: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,206,77';
  const fly = easeOut((tt - 1.4) / 1.6);
  // the world scrolls down as the flyer rises: rooftops sink, clouds pass
  const scroll = fly * H * 1.3;
  x.fillStyle = 'rgb(' + Math.round(lerp(10, 30, fly)) + ',' + Math.round(lerp(12, 40, fly)) + ',' + Math.round(lerp(28, 80, fly)) + ')';
  x.fillRect(0, 0, W, H);
  // rooftops
  x.fillStyle = 'rgb(30,34,50)';
  for (let k = 0; k < 7; k++) {
    const bw = W / 7;
    const bh = H * (0.2 + 0.25 * rnd(k, 1));
    x.fillRect(k * bw + 2, H - bh + scroll, bw - 4, bh);
    x.fillStyle = 'rgba(255,214,120,0.7)';
    disc(x, k * bw + bw * 0.5, H - bh * 0.5 + scroll, 1.6 * S, 'rgba(255,214,120,0.7)');
    x.fillStyle = 'rgb(30,34,50)';
  }
  // a band of clouds the flyer punches through
  for (let k = 0; k < 5; k++) cloud(x, W * (0.1 + 0.2 * k), -H * 0.25 + scroll * 0.9, H * 0.22, 'rgba(220,226,240,0.85)');

  const fx = W * 0.5;
  const crouch = tt > 1.0 && tt < 1.4 ? Math.sin((tt - 1.0) / 0.4 * Math.PI) * 4 * S : 0;
  const fy = lerp(H * 0.62, H * 0.72, fly) + crouch;
  const s = H * 0.38;
  // trail of separate sparkles below while rising
  if (tt > 1.4) {
    for (let i = 0; i < 14; i++) {
      const age = ((tt - 1.4) * 2 + i / 14) % 1;
      const k = Math.max(0, 1 - age) * (tt < 3.2 ? 1 : Math.max(0, 1 - (tt - 3.2) / 0.6));
      if (k <= 0.01) continue;
      disc(x, fx + (rnd(i, 2) - 0.5) * s * 0.5, fy + s * 0.5 + age * H * 0.4, 2 * S, 'rgba(' + col + ',' + k.toFixed(3) + ')');
    }
  }
  if (tt < 1.0) glow(x, fx, fy, s * 0.8, col, 0.4 * (0.6 + 0.4 * Math.sin(tt * 8)));
  flyer(x, fx, fy, s, 0.3 + 0.7 * smooth((tt - 0.5) / 0.6) + Math.sin(tt * 9) * 0.1);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.26, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
