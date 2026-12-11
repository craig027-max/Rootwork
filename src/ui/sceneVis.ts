/* Vis (see) — a ~7s story scene: a pitch-dark attic; a flashlight clicks on and its beam sweeps slowly across, catching dust motes as separate dots, until it lands on a framed picture of a sailboat that lights up; then three pictograms (Video, Visible, Vision) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(60,60,80)';
    x.fillRect(-R * 0.52, -R * 0.32, R * 1.04, R * 0.64);
    x.fillStyle = 'rgb(230,230,240)';
    for (let k = 0; k < 4; k++) {
      x.fillRect(-R * 0.44 + k * R * 0.26, -R * 0.28, R * 0.12, R * 0.08);
      x.fillRect(-R * 0.44 + k * R * 0.26, R * 0.2, R * 0.12, R * 0.08);
    }
    x.fillStyle = 'rgb(130,200,250)';
    x.fillRect(-R * 0.42, -R * 0.14, R * 0.36, R * 0.28);
    x.fillRect(R * 0.06, -R * 0.14, R * 0.36, R * 0.28);
  } else if (kind === 1) {
    x.fillStyle = 'rgba(250,240,170,0.5)';
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.5);
    x.lineTo(R * 0.1, -R * 0.5);
    x.lineTo(R * 0.42, R * 0.4);
    x.lineTo(-R * 0.42, R * 0.4);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.22, R * 0.16, 'rgb(250,200,80)');
  } else {
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.ellipse(0, 0, R * 0.55, R * 0.3, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, 0, 0, R * 0.22, 'rgb(150,110,70)');
    disc(x, 0, 0, R * 0.1, 'rgb(20,20,40)');
  }
}

const LABELS = ['Video', 'Visible', 'Vision'];

export const vis: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,8,14)';
  x.fillRect(0, 0, W, H);

  const fx = W * 0.08;
  const fy = H * 0.86;
  const on = smooth((tt - 0.6) / 0.15);
  const sweep = smooth((tt - 0.8) / 2.4);
  const ang = lerp(-0.05, -0.32, sweep);
  // the picture on the far wall (dim until the beam finds it)
  const px = W * 0.74;
  const py = H * 0.6;
  const lit = smooth((tt - 2.9) / 0.4);
  x.fillStyle = 'rgba(150,110,70,' + (0.15 + 0.85 * lit).toFixed(3) + ')';
  x.fillRect(px - W * 0.1, py - H * 0.18, W * 0.2, H * 0.36);
  x.fillStyle = 'rgba(130,190,240,' + (0.08 + 0.92 * lit).toFixed(3) + ')';
  x.fillRect(px - W * 0.085, py - H * 0.14, W * 0.17, H * 0.28);
  x.fillStyle = 'rgba(245,245,250,' + lit.toFixed(3) + ')';
  x.beginPath();
  x.moveTo(px, py - H * 0.1);
  x.lineTo(px, py + H * 0.06);
  x.lineTo(px + W * 0.05, py + H * 0.06);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgba(200,80,60,' + lit.toFixed(3) + ')';
  x.fillRect(px - W * 0.04, py + H * 0.07, W * 0.09, H * 0.04);
  // the beam
  if (on > 0) {
    const L = W * 0.75;
    x.save();
    x.translate(fx, fy);
    x.rotate(ang);
    x.fillStyle = 'rgba(250,240,170,' + (0.22 * on).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(L, -H * 0.16);
    x.lineTo(L, H * 0.16);
    x.closePath();
    x.fill();
    x.restore();
  }
  // dust motes: separate dots that show up only inside the beam
  for (let i = 0; i < 34; i++) {
    const d = W * (0.12 + rnd(i, 1) * 0.6);
    const off = (rnd(i, 2) - 0.5) * 2 * (H * 0.16) * (d / (W * 0.75));
    const drift = still ? 0 : Math.sin(tt * 0.8 + i) * H * 0.02;
    const mx = fx + Math.cos(ang) * d - Math.sin(ang) * off;
    const my = fy + Math.sin(ang) * d + Math.cos(ang) * off + drift;
    if (on <= 0 || my < H * 0.36) continue;
    disc(x, mx, my, dot(S), 'rgba(255,248,220,' + (0.8 * on).toFixed(3) + ')');
  }
  // the flashlight
  x.save();
  x.translate(fx, fy);
  x.rotate(ang);
  x.fillStyle = 'rgb(120,130,150)';
  x.fillRect(-W * 0.07, -H * 0.04, W * 0.07, H * 0.08);
  x.fillStyle = 'rgb(250,240,170)';
  x.fillRect(-W * 0.005, -H * 0.05, W * 0.01, H * 0.1);
  x.restore();

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
