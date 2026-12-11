/* Merid (noon) — a ~7s story scene: a sundial sits in the dark, the sun rises low and casts a long
   shadow, then climbs straight up to the very top of the sky as the shadow shrinks to a stub, the
   light blazes and separate motes of heat shimmer up; then three pictograms (Meridian, Antemeridian,
   Meridiem) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    disc(x, 0, 0, R * 0.55, 'rgb(80,150,230)');
    x.strokeStyle = 'rgb(250,200,70)';
    x.lineWidth = Math.max(1.8, R * 0.12);
    x.beginPath();
    x.ellipse(0, 0, R * 0.18, R * 0.55, 0, 0, Math.PI * 2);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(255,200,90)';
    x.beginPath();
    x.arc(0, R * 0.2, R * 0.38, Math.PI, 0);
    x.fill();
    x.fillStyle = 'rgb(60,140,90)';
    x.fillRect(-R * 0.6, R * 0.2, R * 1.2, R * 0.3);
    x.strokeStyle = 'rgb(255,200,90)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    for (let k = 0; k < 5; k++) {
      const a = Math.PI + (k + 0.5) * (Math.PI / 5);
      x.beginPath();
      x.moveTo(Math.cos(a) * R * 0.46, R * 0.2 + Math.sin(a) * R * 0.46);
      x.lineTo(Math.cos(a) * R * 0.6, R * 0.2 + Math.sin(a) * R * 0.6);
      x.stroke();
    }
  } else {
    disc(x, 0, 0, R * 0.55, 'rgb(240,240,250)');
    x.strokeStyle = 'rgb(40,40,60)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, -R * 0.42);
    x.moveTo(-R * 0.03, 0);
    x.lineTo(-R * 0.03, -R * 0.3);
    x.stroke();
    disc(x, 0, 0, R * 0.06, 'rgb(240,90,80)');
  }
}

const LABELS = ['Meridian', 'Antemeridian', 'Meridiem'];

export const merid: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,10,26)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.84;
  // the sun rises low on the right and climbs straight up
  const climb = smooth((tt - 0.6) / 2.8);
  const sx = W * 0.85;
  const sy = lerp(ground + H * 0.05, H * 0.3, climb);
  const lit = smooth((tt - 0.6) / 0.6);
  glow(x, sx, sy, H * (0.5 + climb * 0.5), '255,200,110', (0.3 + 0.35 * climb) * lit);
  disc(x, sx, sy, H * 0.11, 'rgba(255,215,120,' + lit.toFixed(3) + ')');
  x.fillStyle = 'rgb(60,110,70)';
  x.fillRect(0, ground, W, H - ground);
  // the sundial and its shrinking shadow
  const dx = W * 0.32;
  x.fillStyle = 'rgb(170,165,180)';
  x.beginPath();
  x.ellipse(dx, ground, W * 0.12, H * 0.05, 0, 0, Math.PI * 2);
  x.fill();
  const shadowLen = lerp(W * 0.3, W * 0.02, climb) * lit;
  x.fillStyle = 'rgba(20,30,25,0.6)';
  x.beginPath();
  x.moveTo(dx, ground - H * 0.01);
  x.lineTo(dx - shadowLen, ground + H * 0.01);
  x.lineTo(dx - shadowLen, ground + H * 0.04);
  x.lineTo(dx, ground + H * 0.03);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(200,195,210)';
  x.beginPath();
  x.moveTo(dx - H * 0.02, ground - H * 0.01);
  x.lineTo(dx + H * 0.08, ground - H * 0.01);
  x.lineTo(dx - H * 0.02, ground - H * 0.18);
  x.closePath();
  x.fill();
  // heat motes shimmer up: separate dots
  for (let i = 0; i < 28; i++) {
    const st = 2.6 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    disc(x, W * (0.05 + rnd(i, 2) * 0.9) + Math.sin(u * 8 + i) * 3, ground - u * H * (0.2 + rnd(i, 3) * 0.3), dot(S), 'rgba(255,230,160,' + Math.sin(u * Math.PI).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
