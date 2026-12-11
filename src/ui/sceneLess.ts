/* Less (without) — a ~7s story scene: a leafy tree stands on a hill; a gust shakes it and every leaf blows away as separate dots until the branches are bare, and a bird lands on the empty branch; then three pictograms (Fearless, Endless, Spotless) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(90,150,240)';
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.lineTo(R * 0.42, -R * 0.32);
    x.quadraticCurveTo(R * 0.4, R * 0.3, 0, R * 0.5);
    x.quadraticCurveTo(-R * 0.4, R * 0.3, -R * 0.42, -R * 0.32);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(240,245,255)';
    x.fillRect(-R * 0.06, -R * 0.3, R * 0.12, R * 0.5);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(180,140,240)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.ellipse(-R * 0.24, 0, R * 0.22, R * 0.2, 0, 0, Math.PI * 2);
    x.stroke();
    x.beginPath();
    x.ellipse(R * 0.24, 0, R * 0.22, R * 0.2, 0, 0, Math.PI * 2);
    x.stroke();
  } else {
    disc(x, 0, R * 0.05, R * 0.46, 'rgb(235,240,250)');
    disc(x, 0, R * 0.05, R * 0.3, 'rgb(250,252,255)');
    x.fillStyle = 'rgb(250,230,120)';
    x.fillRect(R * 0.2, -R * 0.5, R * 0.08, R * 0.3);
    x.fillRect(R * 0.09, -R * 0.39, R * 0.3, R * 0.08);
  }
}

const LABELS = ['Fearless', 'Endless', 'Spotless'];

export const lessPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,30)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  x.fillStyle = 'rgb(50,80,55)';
  x.fillRect(0, ground, W, H - ground);
  const tx = W * 0.5;
  const shake = still ? 0 : Math.sin(tt * 18) * W * 0.004 * (smooth((tt - 0.8) / 0.3) - smooth((tt - 3.0) / 0.4));
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(tx - W * 0.015, H * 0.55, W * 0.03, ground - H * 0.55);
  x.strokeStyle = 'rgb(110,75,50)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(tx + shake, H * 0.62);
  x.lineTo(tx - W * 0.09 + shake, H * 0.46);
  x.moveTo(tx + shake, H * 0.6);
  x.lineTo(tx + W * 0.09 + shake, H * 0.44);
  x.stroke();
  // the leafy crown thins out as the gust strips it
  const bare = smooth((tt - 0.9) / 2.4);
  if (bare < 0.98) {
    x.fillStyle = 'rgba(80,170,90,' + (1 - bare).toFixed(3) + ')';
    x.beginPath();
    x.ellipse(tx + shake, H * 0.5, W * 0.13, H * 0.13, 0, 0, Math.PI * 2);
    x.fill();
  }
  // leaves blowing off: separate dots drifting right
  for (let i = 0; i < 70; i++) {
    const st = 0.9 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 1.3;
    if (u < 0 || u > 1) continue;
    const lx = tx + (rnd(i, 2) - 0.5) * W * 0.24 + u * W * 0.4;
    const ly = H * 0.5 + (rnd(i, 3) - 0.5) * H * 0.22 + Math.sin(u * 5 + i) * H * 0.04 + u * H * 0.25;
    disc(x, lx, ly, dot(S), i % 3 === 0 ? 'rgb(220,180,70)' : 'rgb(110,190,100)');
  }
  // a bird lands on the bare branch
  const land = smooth((tt - 3.4) / 0.8);
  if (land > 0) {
    const bxp = lerp(W * 0.02, tx + W * 0.08, land);
    const byp = lerp(H * 0.5, H * 0.42, land);
    disc(x, bxp, byp, H * 0.04, 'rgb(90,140,230)');
    disc(x, bxp + H * 0.035, byp - H * 0.02, H * 0.025, 'rgb(90,140,230)');
    x.fillStyle = 'rgb(250,180,60)';
    x.fillRect(bxp + H * 0.055, byp - H * 0.025, H * 0.025, H * 0.012);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
