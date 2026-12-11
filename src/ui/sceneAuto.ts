/* Auto (self) — a ~7s story scene: a little toy car sits parked on a looping track with nobody around; its headlights blink on by themselves and it drives a lap on its own, kicking up separate dust dots, then parks itself back in its spot; then three pictograms (Automatic, Autograph, Automobile) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function car(x: CanvasRenderingContext2D, px: number, py: number, s: number, lights: number): void {
  x.fillStyle = 'rgb(230,80,70)';
  x.fillRect(px - s * 0.5, py - s * 0.3, s, s * 0.25);
  x.fillRect(px - s * 0.28, py - s * 0.5, s * 0.5, s * 0.22);
  x.fillStyle = 'rgb(170,210,240)';
  x.fillRect(px - s * 0.22, py - s * 0.45, s * 0.18, s * 0.13);
  x.fillRect(px + s * 0.02, py - s * 0.45, s * 0.15, s * 0.13);
  disc(x, px - s * 0.3, py - s * 0.04, s * 0.11, 'rgb(30,30,40)');
  disc(x, px + s * 0.3, py - s * 0.04, s * 0.11, 'rgb(30,30,40)');
  if (lights > 0) disc(x, px + s * 0.5, py - s * 0.2, s * 0.06 + lights * s * 0.04, 'rgba(255,240,150,' + (0.5 + 0.5 * lights).toFixed(3) + ')');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(180,190,210)';
    for (let k = 0; k < 8; k++) {
      x.save();
      x.rotate((k * Math.PI) / 4);
      x.fillRect(-R * 0.09, -R * 0.52, R * 0.18, R * 0.2);
      x.restore();
    }
    disc(x, 0, 0, R * 0.36, 'rgb(180,190,210)');
    disc(x, 0, 0, R * 0.14, 'rgb(40,45,60)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,235,215)';
    x.fillRect(-R * 0.52, -R * 0.32, R * 1.04, R * 0.64);
    x.strokeStyle = 'rgb(60,70,160)';
    x.lineWidth = Math.max(1.5, R * 0.08);
    x.beginPath();
    x.moveTo(-R * 0.38, R * 0.1);
    x.quadraticCurveTo(-R * 0.2, -R * 0.3, -R * 0.05, R * 0.08);
    x.quadraticCurveTo(R * 0.1, R * 0.25, R * 0.36, -R * 0.12);
    x.stroke();
  } else {
    car(x, 0, R * 0.3, R * 0.95, 0);
  }
}

const LABELS = ['Automatic', 'Autograph', 'Automobile'];

export const autoPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,18,28)';
  x.fillRect(0, 0, W, H);

  // an oval track low in the frame, under the badge row
  const cx = W * 0.5;
  const cy = H * 0.72;
  const rx = W * 0.3;
  const ry = H * 0.17;
  x.strokeStyle = 'rgb(70,75,95)';
  x.lineWidth = Math.max(5, H * 0.07);
  x.beginPath();
  x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  x.stroke();
  // parking spot at the bottom of the loop
  x.fillStyle = 'rgb(240,220,90)';
  x.fillRect(cx - W * 0.07, cy + ry + H * 0.05, W * 0.14, H * 0.02);
  const lights = smooth((tt - 0.6) / 0.2) * (0.6 + 0.4 * Math.sin(tt * 10)) * (1 - smooth((tt - 4.0) / 0.3));
  const lap = smooth((tt - 1.0) / 2.8);
  const a = Math.PI / 2 - lap * Math.PI * 2;
  const px = cx + Math.cos(a) * rx;
  const py = cy + Math.sin(a) * ry;
  car(x, px, py + H * 0.05, H * 0.3, still ? 0 : lights);
  // dust: separate dots kicked up behind the car while it drives
  for (let i = 0; i < 70; i++) {
    const st = 1.0 + rnd(i, 1) * 2.8;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const g = Math.PI / 2 - smooth((st - 1.0) / 2.8) * Math.PI * 2;
    const dx = cx + Math.cos(g) * rx + (rnd(i, 2) - 0.5) * W * 0.05;
    const dy = cy + Math.sin(g) * ry + H * 0.04 - u * H * 0.08 + (rnd(i, 3) - 0.5) * H * 0.05;
    disc(x, dx, dy, dot(S), 'rgba(190,180,160,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
