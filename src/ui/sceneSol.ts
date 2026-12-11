/* Sol (sun) — a ~7s story scene: a frosty grey field before dawn with snowflakes drifting as separate dots; the sun climbs up from behind the hill on the right, the sky warms, the frost melts and a row of flowers opens; then three pictograms (Solar, Solstice, Parasol) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.save();
    x.transform(1, 0, -0.35, 1, 0, 0);
    x.fillStyle = 'rgb(60,110,200)';
    x.fillRect(-R * 0.4, -R * 0.3, R * 0.8, R * 0.5);
    x.strokeStyle = 'rgb(190,215,250)';
    x.lineWidth = Math.max(1, R * 0.05);
    x.strokeRect(-R * 0.4, -R * 0.3, R * 0.8, R * 0.5);
    x.beginPath();
    x.moveTo(0, -R * 0.3);
    x.lineTo(0, R * 0.2);
    x.moveTo(-R * 0.4, -R * 0.05);
    x.lineTo(R * 0.4, -R * 0.05);
    x.stroke();
    x.restore();
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(-R * 0.04, R * 0.2, R * 0.08, R * 0.28);
  } else if (kind === 1) {
    disc(x, 0, R * 0.1, R * 0.3, 'rgb(250,190,70)');
    x.fillStyle = 'rgb(60,100,70)';
    x.fillRect(-R * 0.52, R * 0.12, R * 1.04, R * 0.3);
    x.fillStyle = 'rgb(250,190,70)';
    x.fillRect(-R * 0.04, -R * 0.5, R * 0.08, R * 0.18);
  } else {
    x.fillStyle = 'rgb(240,110,120)';
    x.beginPath();
    x.arc(0, -R * 0.05, R * 0.5, Math.PI, 0);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(250,240,220)';
    x.beginPath();
    x.moveTo(0, -R * 0.55);
    x.lineTo(R * 0.2, -R * 0.05);
    x.lineTo(-R * 0.2, -R * 0.05);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(200,200,210)';
    x.fillRect(-R * 0.03, -R * 0.05, R * 0.06, R * 0.5);
  }
}

const LABELS = ['Solar', 'Solstice', 'Parasol'];

export const sol: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,18,30)';
  x.fillRect(0, 0, W, H);

  const rise = smooth((tt - 0.8) / 2.6);
  // the sky warms behind everything (a wash over the background)
  x.fillStyle = 'rgba(250,170,90,' + (0.25 * rise).toFixed(3) + ')';
  x.fillRect(0, H * 0.35, W, H * 0.65);
  // the sun climbs on the right, staying under the badge row
  const sx = W * 0.9;
  const sy = lerp(H * 0.95, H * 0.5, rise);
  disc(x, sx, sy, H * 0.16, 'rgba(250,200,80,0.25)');
  disc(x, sx, sy, H * 0.11, 'rgb(250,200,80)');
  // the hill
  const hill = H * 0.82;
  x.fillStyle = 'rgb(50,90,60)';
  x.beginPath();
  x.ellipse(W * 0.75, hill + H * 0.2, W * 0.35, H * 0.3, 0, Math.PI, 0);
  x.fill();
  // the field, frosty grey then green
  x.fillStyle = 'rgb(' + Math.round(lerp(150, 70, rise)) + ',' + Math.round(lerp(160, 140, rise)) + ',' + Math.round(lerp(175, 80, rise)) + ')';
  x.fillRect(0, hill, W, H - hill);
  // flowers open once it is warm
  const bloom = smooth((tt - 3.2) / 0.6);
  for (let k = 0; k < 5; k++) {
    const fx = W * (0.1 + k * 0.13);
    const fy = hill - H * 0.1 * bloom;
    x.strokeStyle = 'rgb(90,170,90)';
    x.lineWidth = Math.max(1.6, H * 0.02);
    x.beginPath();
    x.moveTo(fx, hill);
    x.lineTo(fx, fy);
    x.stroke();
    if (bloom > 0) disc(x, fx, fy, H * 0.035 * bloom, k % 2 === 0 ? 'rgb(250,200,90)' : 'rgb(250,140,170)');
  }
  // snowflakes: separate dots drifting down, thinning out as the sun warms the field
  for (let i = 0; i < 60; i++) {
    const st = rnd(i, 1) * 3.2;
    const u = (tt - st) / 1.6;
    if (u < 0 || u > 1) continue;
    const fx = rnd(i, 2) * W * 0.8;
    const fy = H * 0.38 + u * (hill - H * 0.38) + Math.sin(u * 6 + i) * H * 0.02;
    const a = (1 - u * 0.4) * (1 - smooth((st - 1.6) / 1.6));
    if (a <= 0.02) continue;
    disc(x, fx, fy, dot(S), 'rgba(235,240,255,' + a.toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
