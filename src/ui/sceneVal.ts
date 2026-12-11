/* Val (worth) — a ~7s story scene: a dull grey lump sits in a dark mine; a pick taps it, it cracks
   open and a big sparkling gem shines out, throwing separate glints of light, and it tips a balance
   down on its side; then three pictograms (Value, Evaluate, Invaluable) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function gem(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(px - s * 0.5, py - s * 0.15);
  x.lineTo(px - s * 0.25, py - s * 0.45);
  x.lineTo(px + s * 0.25, py - s * 0.45);
  x.lineTo(px + s * 0.5, py - s * 0.15);
  x.lineTo(px, py + s * 0.5);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgba(255,255,255,0.45)';
  x.beginPath();
  x.moveTo(px - s * 0.25, py - s * 0.45);
  x.lineTo(px, py - s * 0.15);
  x.lineTo(px - s * 0.5, py - s * 0.15);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) gem(x, 0, 0, R * 1.0, 'rgb(110,200,250)');
  else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,70)';
    x.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = (k % 2 === 0 ? 0.3 : 0.13) * R;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      if (k === 0) x.moveTo(-R * 0.1 + Math.cos(a) * r, -R * 0.1 + Math.sin(a) * r);
      else x.lineTo(-R * 0.1 + Math.cos(a) * r, -R * 0.1 + Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(240,240,250)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.lineCap = 'round';
    x.beginPath();
    x.arc(-R * 0.1, -R * 0.1, R * 0.4, 0, Math.PI * 2);
    x.stroke();
    x.lineWidth = Math.max(2, R * 0.16);
    x.beginPath();
    x.moveTo(R * 0.2, R * 0.2);
    x.lineTo(R * 0.5, R * 0.5);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(170,110,60)';
    x.fillRect(-R * 0.55, -R * 0.05, R * 1.1, R * 0.55);
    x.beginPath();
    x.ellipse(0, -R * 0.05, R * 0.55, R * 0.3, 0, Math.PI, 0);
    x.fill();
    x.fillStyle = 'rgb(250,200,70)';
    x.fillRect(-R * 0.55, -R * 0.08, R * 1.1, R * 0.08);
    x.fillRect(-R * 0.08, -R * 0.08, R * 0.16, R * 0.22);
  }
}

const LABELS = ['Value', 'Evaluate', 'Invaluable'];

export const val: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,10,20)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  x.fillStyle = 'rgb(70,55,50)';
  x.fillRect(0, ground, W, H - ground);
  const gx = W * 0.3;
  const gy = ground - H * 0.2;
  // a pick taps three times
  const taps = Math.min(3, Math.max(0, (tt - 0.6) / 0.4));
  const swing = taps < 3 ? Math.abs(Math.sin(taps * Math.PI)) : 0;
  if (tt < 2.0 && tt > 0.4) {
    x.save();
    x.translate(gx + H * 0.35, gy - H * 0.2);
    x.rotate(-0.4 - swing * 0.6);
    x.fillStyle = 'rgb(150,100,60)';
    x.fillRect(-H * 0.02, -H * 0.02, H * 0.04, H * 0.35);
    x.fillStyle = 'rgb(180,180,195)';
    x.beginPath();
    x.moveTo(-H * 0.16, -H * 0.02);
    x.quadraticCurveTo(0, -H * 0.1, H * 0.16, -H * 0.02);
    x.lineTo(0, H * 0.02);
    x.closePath();
    x.fill();
    x.restore();
  }
  // the lump cracks open into a gem
  const crack = smooth((tt - 1.8) / 0.4);
  const pop = easeBack((tt - 2.0) / 0.5);
  if (crack < 1) {
    x.fillStyle = 'rgb(110,105,110)';
    x.beginPath();
    x.ellipse(gx - crack * H * 0.12, gy, H * 0.16, H * 0.14, -crack * 0.5, Math.PI * 0.5, Math.PI * 1.5);
    x.fill();
    x.beginPath();
    x.ellipse(gx + crack * H * 0.12, gy, H * 0.16, H * 0.14, crack * 0.5, -Math.PI * 0.5, Math.PI * 0.5);
    x.fill();
  }
  if (pop > 0.01) {
    glow(x, gx, gy, H * 0.5, '140,210,255', 0.5 * Math.min(1, pop));
    gem(x, gx, gy - H * 0.05 * pop, H * 0.32 * pop, 'rgb(110,200,250)');
    star(x, gx + H * 0.08, gy - H * 0.15, 6 * S, twinkle(tt * 3, 6) * Math.min(1, pop));
  }
  // separate glints thrown off
  for (let i = 0; i < 44; i++) {
    const st = 2.0 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const d = u * H * (0.2 + rnd(i, 3) * 0.3);
    disc(x, gx + Math.cos(a) * d * 1.4, gy + Math.sin(a) * d, dot(S), 'rgba(200,240,255,' + (1 - u).toFixed(3) + ')');
  }
  // the balance tips toward the gem's side
  const bx = W * 0.72;
  const tilt = smooth((tt - 2.6) / 0.5) * 0.35;
  const beamY = ground - H * 0.5;
  x.fillStyle = 'rgb(160,150,170)';
  x.fillRect(bx - 2, beamY, 4, H * 0.5);
  x.save();
  x.translate(bx, beamY);
  x.rotate(-tilt);
  x.fillRect(-W * 0.12, -2, W * 0.24, 4);
  x.restore();
  const pan = (side: number): [number, number] => [bx + side * W * 0.12 * Math.cos(tilt), beamY - side * W * 0.12 * Math.sin(tilt) + H * 0.12];
  for (const side of [-1, 1]) {
    const [px, py] = pan(side);
    x.strokeStyle = 'rgb(160,150,170)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.moveTo(px, py - H * 0.12);
    x.lineTo(px, py);
    x.stroke();
    x.fillStyle = 'rgb(160,150,170)';
    x.beginPath();
    x.ellipse(px, py, H * 0.1, H * 0.03, 0, 0, Math.PI);
    x.fill();
  }
  if (tilt > 0.01) gem(x, pan(-1)[0], pan(-1)[1] - H * 0.05, H * 0.1, 'rgb(110,200,250)');
  disc(x, pan(1)[0], pan(1)[1] - H * 0.03, H * 0.03, 'rgb(150,140,130)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
