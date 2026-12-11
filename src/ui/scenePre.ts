/* Pre (before) — a ~7s story scene: a small glowing dot ticks round in the dark, a dark cloud
   drifts in from the right, and BEFORE the first drop falls a kid opens an umbrella; then
   separate raindrops pour and bounce off it while the kid stays dry, then three pictograms
   (preview, predict, prevent) snap together. No words unless opts.reveal. */

import { disc, glow, person, type SceneFn } from './sceneUtil';
import { cloud } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const DROPS = 34;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // preview: a screen with a play triangle and an eye glint
    x.fillStyle = 'rgb(30,36,70)';
    x.strokeStyle = 'rgb(190,170,255)';
    x.lineWidth = R * 0.12;
    x.beginPath();
    x.rect(-R * 0.68, -R * 0.45, R * 1.36, R * 0.9);
    x.fill();
    x.stroke();
    x.fillStyle = 'rgb(255,214,90)';
    x.beginPath();
    x.moveTo(-R * 0.15, -R * 0.22);
    x.lineTo(R * 0.3, 0);
    x.lineTo(-R * 0.15, R * 0.22);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // predict: crystal ball
    glow(x, 0, -R * 0.1, R * 0.7, '200,160,255', 0.5);
    disc(x, 0, -R * 0.1, R * 0.48, 'rgb(190,160,255)');
    disc(x, -R * 0.16, -R * 0.26, R * 0.12, 'rgba(255,255,255,0.8)');
    x.fillStyle = 'rgb(200,150,90)';
    x.fillRect(-R * 0.42, R * 0.36, R * 0.84, R * 0.18);
  } else {
    // prevent: a hand-stop circle
    disc(x, 0, 0, R * 0.62, 'rgb(240,80,90)');
    x.fillStyle = 'rgb(255,255,255)';
    x.fillRect(-R * 0.4, -R * 0.09, R * 0.8, R * 0.18);
  }
}

const LABELS = ['Preview', 'Predict', 'Prevent'];

export const pre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '177,140,255';
  const dim = smooth((tt - 0.9) / 0.8);
  x.fillStyle = 'rgb(' + Math.round(lerp(8, 70, dim)) + ',' + Math.round(lerp(8, 90, dim)) + ',' + Math.round(lerp(22, 130, dim)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 50, dim)) + ',' + Math.round(lerp(18, 64, dim)) + ',' + Math.round(lerp(30, 80, dim)) + ')';
  x.fillRect(0, gY, W, H - gY);

  /* mystery: a dot ticks round a faint ring, then fades into the scene */
  const myst = 1 - smooth((tt - 0.9) / 0.6);
  if (myst > 0.01) {
    const cx = W * 0.3;
    const cy = H * 0.5;
    const r = 15 * S;
    x.strokeStyle = 'rgba(' + col + ',' + (0.4 * myst).toFixed(3) + ')';
    x.lineWidth = Math.max(1, 1.5 * S);
    x.beginPath();
    x.arc(cx, cy, r, 0, 6.2831853);
    x.stroke();
    const a = -Math.PI / 2 + tt * 5;
    glow(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 12 * S, col, 0.8 * myst);
    disc(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.5 * S, 'rgba(255,250,230,' + myst.toFixed(3) + ')');
  }

  /* dark cloud drifts in from the right */
  const cIn = smooth((tt - 1.0) / 1.2);
  const cxC = lerp(W * 1.15, W * 0.55, cIn);
  const cyC = H * 0.2;
  if (cIn > 0.01) cloud(x, cxC, cyC, 30 * S, 'rgb(' + Math.round(lerp(120, 70, cIn)) + ',' + Math.round(lerp(130, 80, cIn)) + ',' + Math.round(lerp(160, 110, cIn)) + ')');

  /* the kid and the umbrella: it opens BEFORE the first drop (rain starts ~3.0) */
  const kx = W * 0.28;
  const kidA = smooth((tt - 0.9) / 0.5);
  if (kidA > 0.01) {
    x.save();
    x.globalAlpha = kidA;
    x.translate(kx, gY);
    x.scale(S * 0.8, S * 0.8);
    person(x, 0, 0, '255,240,220', 0);
    x.restore();
  }
  const open = easeBack((tt - 2.0) / 0.5);
  const ux = kx;
  const uy = gY - 50 * S;
  if (open > 0.01) {
    x.save();
    x.translate(ux, uy);
    x.scale(open, open);
    x.fillStyle = 'rgb(255,120,150)';
    x.beginPath();
    x.arc(0, 0, 24 * S, Math.PI, 0);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(255,200,90)';
    x.beginPath();
    x.arc(0, 0, 24 * S, Math.PI * 1.35, Math.PI * 1.65);
    x.lineTo(0, 0);
    x.fill();
    x.strokeStyle = 'rgb(220,220,230)';
    x.lineWidth = 2 * S;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, 30 * S);
    x.stroke();
    x.restore();
  }

  /* rain: separate drops fall, bounce off the umbrella, and splash on the ground */
  const G = 520 * S;
  for (let i = 0; i < DROPS; i++) {
    const t0 = 3.0 + (i / DROPS) * 1.6;
    const dt = tt - t0;
    if (dt < 0 || cIn < 0.9) continue;
    const dx = W * (0.25 + 0.7 * rnd(i, 1));
    const y0 = cyC + 10 * S;
    const yy = y0 + 40 * S * dt + 0.5 * G * dt * dt;
    const onUmb = Math.abs(dx - ux) < 24 * S;
    const stopY = onUmb ? uy - Math.sqrt(Math.max(0, 1 - Math.pow((dx - ux) / (24 * S), 2))) * 24 * S : gY;
    if (yy < stopY) {
      disc(x, dx, yy, 1.5 * S, 'rgba(170,220,255,0.95)');
    } else {
      const tHit = (-40 * S + Math.sqrt(1600 * S * S + 2 * G * (stopY - y0))) / G;
      const u = dt - tHit;
      if (u < 0.28) {
        const a = 1 - u / 0.28;
        for (let k = -1; k <= 1; k += 2) disc(x, dx + k * 16 * S * u, stopY - (36 * S * u - 0.5 * G * 0.5 * u * u), 0.9 * S, 'rgba(200,236,255,' + a.toFixed(3) + ')');
      }
    }
  }
  if (tt > 4.2) star(x, ux + 18 * S, uy - 18 * S, 6 * S, twinkle((tt - 4.2) * 4, 8));

  payoff(x, tt, { cx: W * 0.68, cy: H * 0.5, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.14, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
