/* Rupt (break) — a ~7s story scene: a dull red glow throbs under dark ground, cracks of light
   split across the surface, then a mountain heaves up and bursts — separate lava blobs and
   rocks fly out and bounce down — then three pictograms (erupt, interrupt, rupture) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { clamp01, easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const BLOBS = 22;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  if (kind === 0) {
    // erupt: a volcano with a burst
    x.fillStyle = 'rgb(120,80,70)';
    x.beginPath();
    x.moveTo(-R * 0.7, R * 0.55);
    x.lineTo(-R * 0.18, -R * 0.2);
    x.lineTo(R * 0.18, -R * 0.2);
    x.lineTo(R * 0.7, R * 0.55);
    x.closePath();
    x.fill();
    for (let k = 0; k < 3; k++) disc(x, (k - 1) * R * 0.25, -R * 0.4 - (k === 1 ? R * 0.15 : 0), R * 0.12, 'rgb(255,110,50)');
  } else if (kind === 1) {
    // interrupt: two speech bubbles, a jagged bolt cutting between them
    x.fillStyle = 'rgb(140,190,255)';
    x.beginPath();
    x.ellipse(-R * 0.35, -R * 0.2, R * 0.3, R * 0.22, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(255,190,120)';
    x.beginPath();
    x.ellipse(R * 0.35, R * 0.25, R * 0.3, R * 0.22, 0, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgb(255,90,60)';
    x.lineWidth = R * 0.11;
    x.beginPath();
    x.moveTo(R * 0.1, -R * 0.6);
    x.lineTo(-R * 0.08, -R * 0.05);
    x.lineTo(R * 0.12, R * 0.0);
    x.lineTo(-R * 0.1, R * 0.6);
    x.stroke();
  } else {
    // rupture: a pipe split with a jagged crack, drops spilling
    x.fillStyle = 'rgb(170,180,195)';
    x.fillRect(-R * 0.7, -R * 0.4, R * 0.6, R * 0.3);
    x.fillRect(R * 0.1, -R * 0.4, R * 0.6, R * 0.3);
    x.strokeStyle = 'rgb(255,110,50)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.45);
    x.lineTo(R * 0.02, -R * 0.3);
    x.lineTo(-R * 0.04, -R * 0.2);
    x.lineTo(R * 0.1, -R * 0.05);
    x.stroke();
    for (let k = 0; k < 3; k++) disc(x, (k - 1) * R * 0.16, R * 0.15 + k * R * 0.14, R * 0.08, 'rgb(110,180,255)');
  }
}

const LABELS = ['Erupt', 'Interrupt', 'Rupture'];

export const rupt: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const hot = pal[0] ?? '255,110,50';
  x.fillStyle = 'rgb(14,8,12)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.78;
  const vx = W * 0.5;

  /* the mountain heaves up from the ground */
  const rise = easeOut((tt - 1.4) / 0.9);
  const peakY = lerp(gY, H * 0.42, rise);
  const shake = tt > 1.0 && tt < 2.6 ? Math.sin(tt * 60) * 1.5 * S : 0;
  x.fillStyle = 'rgb(112,70,62)';
  x.beginPath();
  x.moveTo(vx - W * 0.3, gY);
  x.lineTo(vx - W * 0.05 + shake, peakY);
  x.lineTo(vx + W * 0.05 + shake, peakY);
  x.lineTo(vx + W * 0.3, gY);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(46,30,30)';
  x.fillRect(0, gY, W, H - gY);

  /* glow under the ground, then cracks of light split outward */
  const throb = 0.35 + 0.25 * Math.sin(tt * 7);
  if (tt < 2.4) glow(x, vx, gY + 6 * S, W * 0.22, hot, throb * (1 - smooth((tt - 1.9) / 0.5)));
  const crack = smooth((tt - 0.6) / 0.8);
  if (crack > 0.01) {
    x.strokeStyle = 'rgba(' + hot + ',' + (0.9 * crack).toFixed(3) + ')';
    x.lineWidth = Math.max(1.5, 2.4 * S);
    for (const side of [-1, 1]) {
      x.beginPath();
      x.moveTo(vx, gY + 2 * S);
      for (let k = 1; k <= 5; k++) x.lineTo(vx + side * W * 0.08 * k * crack, gY + 2 * S + ((k % 2) * 2 - 1) * 4 * S);
      x.stroke();
    }
  }

  /* the burst: separate blobs fly on arcs, fall and bounce */
  const bt = tt - 2.3;
  if (bt > 0) {
    glow(x, vx, peakY, 34 * S, hot, 0.6 * Math.max(0.25, 1 - bt / 1.4));
    for (let i = 0; i < BLOBS; i++) {
      const d = i * 0.06;
      const u = Math.max(0, bt - d);
      if (u <= 0) continue;
      const vxi = (rnd(i, 1) - 0.5) * W * 0.55;
      const vyi = -(0.9 + rnd(i, 2) * 0.8) * H * 1.2;
      const g = H * 2.6;
      let px = vx + vxi * Math.min(u, 1.6);
      let py = peakY + vyi * u + 0.5 * g * u * u;
      if (py > gY - 2 * S) {
        py = gY - 2 * S - Math.abs(Math.sin(u * 8)) * 4 * S * Math.max(0, 1.6 - u);
        px = vx + vxi * Math.min(u, 1.6);
      }
      const isRock = i % 3 === 0;
      const cool = clamp01((u - 1.0) / 1.2);
      const c = isRock ? 'rgb(150,120,110)' : 'rgb(255,' + Math.round(lerp(150, 70, cool)) + ',50)';
      disc(x, px, py, Math.min(3, Math.max(2.4, (isRock ? 2.2 : 1.9) * S)), c);
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.22, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
