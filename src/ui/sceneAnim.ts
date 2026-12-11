/* Anim (life, as in a living creature) — a ~7s story scene: a lone egg wobbles in the dark,
   cracks, separate shell bits fly, a chick hatches, blinks, hops and chirps with a pulsing
   heart, then three pictograms (animal, animate, unanimous) snap together.
   No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const SHELLS = 12;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // animal: a paw print
    disc(x, 0, R * 0.2, R * 0.34, 'rgb(255,150,190)');
    for (const [dx, dy] of [[-0.5, -0.2], [-0.18, -0.5], [0.18, -0.5], [0.5, -0.2]] as const) disc(x, dx * R, dy * R, R * 0.15, 'rgb(255,150,190)');
  } else if (kind === 1) {
    // animate: a bouncing ball in three ghosted positions
    for (let k = 0; k < 3; k++) disc(x, -R * 0.5 + k * R * 0.5, R * 0.3 - Math.sin((k / 2) * Math.PI) * R * 0.7, R * 0.2, 'rgba(255,200,120,' + (0.35 + k * 0.3).toFixed(2) + ')');
    x.strokeStyle = 'rgb(255,150,190)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(-R * 0.7, R * 0.62);
    x.lineTo(R * 0.7, R * 0.62);
    x.stroke();
  } else {
    // unanimous: three raised thumbs-up circles
    for (let k = -1; k <= 1; k++) {
      disc(x, k * R * 0.5, R * 0.1, R * 0.22, 'rgb(255,214,120)');
      x.fillStyle = 'rgb(255,214,120)';
      x.fillRect(k * R * 0.5 - R * 0.06, -R * 0.42, R * 0.12, R * 0.4);
      disc(x, k * R * 0.5, -R * 0.44, R * 0.09, 'rgb(255,214,120)');
    }
  }
}

const LABELS = ['Animal', 'Animate', 'Unanimous'];

export const anim: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '245,122,208';
  const day = smooth((tt - 1.6) / 1.2);
  x.fillStyle = 'rgb(' + Math.round(lerp(10, 255, day)) + ',' + Math.round(lerp(8, 220, day)) + ',' + Math.round(lerp(22, 170, day)) + ')';
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, 'rgb(' + Math.round(lerp(8, 110, day)) + ',' + Math.round(lerp(8, 190, day)) + ',' + Math.round(lerp(20, 235, day)) + ')');
  sky.addColorStop(1, 'rgb(' + Math.round(lerp(14, 255, day)) + ',' + Math.round(lerp(10, 226, day)) + ',' + Math.round(lerp(26, 170, day)) + ')');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, H);
  const gY = H * 0.84;
  x.fillStyle = 'rgb(' + Math.round(lerp(22, 96, day)) + ',' + Math.round(lerp(18, 180, day)) + ',' + Math.round(lerp(24, 100, day)) + ')';
  x.fillRect(0, gY, W, H - gY);

  const ex = W * 0.7;
  const eh = 17 * S;
  const crack = smooth((tt - 2.0) / 0.4);
  const burst = tt > 2.6;
  const wob = !burst ? Math.sin(tt * (7 + 14 * crack)) * (0.05 + 0.18 * crack) : 0;

  /* mystery: the egg glows and rocks */
  if (!burst) {
    glow(x, ex, gY - eh, 30 * S, col, 0.35 + 0.3 * crack);
    x.save();
    x.translate(ex, gY);
    x.rotate(wob);
    x.fillStyle = 'rgb(250,244,226)';
    x.beginPath();
    x.ellipse(0, -eh, eh * 0.78, eh, 0, 0, TAU);
    x.fill();
    if (crack > 0.02) {
      x.strokeStyle = 'rgb(120,90,70)';
      x.lineWidth = Math.max(1, 1.6 * S);
      x.beginPath();
      x.moveTo(-eh * 0.5, -eh * 1.05);
      x.lineTo(-eh * 0.2, -eh * 1.25 * (0.5 + 0.5 * crack));
      x.lineTo(eh * 0.1, -eh * 1.0);
      x.lineTo(eh * 0.45, -eh * 1.2 * (0.5 + 0.5 * crack));
      x.stroke();
    }
    x.restore();
  } else {
    // two shell halves left behind
    x.fillStyle = 'rgb(250,244,226)';
    x.beginPath();
    x.ellipse(ex - eh * 0.35, gY - eh * 0.25, eh * 0.55, eh * 0.35, 0.3, 0, Math.PI);
    x.fill();
    x.beginPath();
    x.ellipse(ex + eh * 0.55, gY - eh * 0.18, eh * 0.4, eh * 0.28, -0.4, 0, Math.PI);
    x.fill();
  }

  /* separate shell bits fly and fall */
  const G = 560 * S;
  for (let i = 0; i < SHELLS; i++) {
    const dt = tt - 2.6;
    if (dt < 0) continue;
    const ang = -Math.PI / 2 + (rnd(i, 1) - 0.5) * 2.6;
    const sp = (50 + rnd(i, 2) * 80) * S;
    const sx = ex + Math.cos(ang) * sp * dt;
    const sy = gY - eh * 1.2 + Math.sin(ang) * sp * dt + 0.5 * G * dt * dt;
    if (sy > gY) continue;
    disc(x, sx, sy, (1.2 + rnd(i, 3)) * S, 'rgb(250,244,226)');
  }

  /* chick pops out, blinks, hops, chirps with a pulsing heart */
  const pop = easeBack((tt - 2.6) / 0.5);
  if (pop > 0.01) {
    const hop = Math.max(0, Math.sin((tt - 3.3) * 6)) * 9 * S * smooth((tt - 3.2) / 0.3);
    const cx = lerp(ex, W * 0.52, easeOut((tt - 3.1) / 1.0));
    const cy = gY - 9 * S - hop;
    x.save();
    x.translate(cx, cy);
    x.scale(pop, pop);
    disc(x, 0, 0, 12 * S, 'rgb(255,226,90)');
    disc(x, -3 * S, -10 * S, 8 * S, 'rgb(255,226,90)');
    x.fillStyle = 'rgb(255,150,60)';
    x.beginPath();
    x.moveTo(-10 * S, -10 * S);
    x.lineTo(-17 * S, -8 * S);
    x.lineTo(-10 * S, -6.5 * S);
    x.closePath();
    x.fill();
    const blink = Math.sin(tt * 5) > 0.93 ? 0.2 : 1;
    x.fillStyle = 'rgb(30,26,40)';
    x.beginPath();
    x.ellipse(-3 * S, -12 * S, 1.6 * S, 1.8 * S * blink, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(255,200,60)';
    x.beginPath();
    x.ellipse(4 * S, 1 * S, 5 * S, 3.5 * S, -0.5, 0, TAU);
    x.fill();
    x.restore();
    // heart pulse above
    const beat = 1 + 0.25 * Math.max(0, Math.sin(tt * 8));
    if (tt > 3.4) {
      x.save();
      x.translate(cx - 4 * S, cy - 26 * S);
      x.scale(beat * 1.3 * S, beat * 1.3 * S);
      x.fillStyle = 'rgba(255,90,130,' + smooth((tt - 3.4) / 0.3).toFixed(3) + ')';
      x.beginPath();
      x.moveTo(0, 4);
      x.bezierCurveTo(-8, -2, -4, -9, 0, -4);
      x.bezierCurveTo(4, -9, 8, -2, 0, 4);
      x.fill();
      x.restore();
    }
    if (tt > 4.0) star(x, cx + 14 * S, cy - 14 * S, 6 * S, twinkle((tt - 4.0) * 4, 8));
  }

  payoff(x, tt, { cx: W * 0.28, cy: H * 0.24, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.17, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
