/* Icon (image) — a ~7s story scene: a kid poses beside a little camera on a stand in the dark; the camera flashes with a burst of separate light dots, a photo slides out blank and slowly fills in with a picture of the kid smiling; then three pictograms (Iconography, Iconic, Iconoclast) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,160,90)';
    x.fillRect(-R * 0.3, -R * 0.26, R * 0.6, R * 0.52);
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.22, -R * 0.18, R * 0.44, R * 0.36);
    disc(x, R * 0.08, -R * 0.06, R * 0.06, 'rgb(250,210,80)');
    x.fillStyle = 'rgb(90,170,90)';
    x.beginPath();
    x.moveTo(-R * 0.22, R * 0.18);
    x.lineTo(-R * 0.06, -R * 0.02);
    x.lineTo(R * 0.1, R * 0.18);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,60)';
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU;
      const rr = i % 2 ? R * 0.11 : R * 0.24;
      if (i === 0) x.moveTo(Math.cos(a) * rr, -R * 0.08 + Math.sin(a) * rr);
      else x.lineTo(Math.cos(a) * rr, -R * 0.08 + Math.sin(a) * rr);
    }
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(200,205,220)';
    x.fillRect(-R * 0.18, R * 0.2, R * 0.36, R * 0.12);
  } else {
    x.fillStyle = 'rgb(200,160,90)';
    x.fillRect(-R * 0.26, -R * 0.26, R * 0.52, R * 0.52);
    x.fillStyle = 'rgb(60,60,80)';
    x.fillRect(-R * 0.18, -R * 0.18, R * 0.36, R * 0.36);
    line(x, [-R * 0.1, -R * 0.26, R * 0.02, -R * 0.02, -R * 0.06, R * 0.08, R * 0.08, R * 0.26], 'rgb(240,240,250)', Math.max(1.5, R * 0.05));
  }
}

const LABELS = ['Iconography', 'Iconic', 'Iconoclast'];

export const icon: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,24,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(80,70,90)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  // kid poses on the left
  const kx = W * 0.2;
  x.fillStyle = 'rgb(240,120,150)';
  x.fillRect(kx - W * 0.025, H * 0.62, W * 0.05, H * 0.16);
  disc(x, kx, H * 0.56, H * 0.06, 'rgb(240,200,160)');
  const pose = smooth((tt - 0.6) / 0.3);
  line(x, [kx + W * 0.025, H * 0.66, kx + W * 0.06, H * 0.66 - pose * H * 0.12], 'rgb(240,200,160)', Math.max(2, H * 0.022));
  line(x, [kx - W * 0.012, H * 0.78, kx - W * 0.015, H * 0.86], 'rgb(60,70,100)', Math.max(2, H * 0.025));
  line(x, [kx + W * 0.012, H * 0.78, kx + W * 0.015, H * 0.86], 'rgb(60,70,100)', Math.max(2, H * 0.025));
  // camera on a stand
  const cx = W * 0.5;
  line(x, [cx, H * 0.66, cx - W * 0.04, H * 0.86], 'rgb(150,150,165)', Math.max(1.5, H * 0.015));
  line(x, [cx, H * 0.66, cx + W * 0.04, H * 0.86], 'rgb(150,150,165)', Math.max(1.5, H * 0.015));
  x.fillStyle = 'rgb(70,70,85)';
  x.fillRect(cx - W * 0.05, H * 0.54, W * 0.1, H * 0.12);
  disc(x, cx - W * 0.03, H * 0.6, H * 0.04, 'rgb(40,40,55)');
  disc(x, cx - W * 0.03, H * 0.6, H * 0.022, 'rgb(110,160,230)');
  const flash = tt > 1.2 && tt < 1.5 ? 1 - (tt - 1.2) / 0.3 : 0;
  disc(x, cx + W * 0.03, H * 0.56, H * (0.015 + 0.05 * flash), 'rgb(255,250,210)');
  if (flash > 0) {
    x.fillStyle = 'rgba(255,250,230,' + (0.25 * flash).toFixed(3) + ')';
    x.fillRect(0, H * 0.4, W, H * 0.46);
  }
  // photo slides out and develops
  const slide = smooth((tt - 1.6) / 0.6);
  const dev = smooth((tt - 2.2) / 1.4);
  if (slide > 0) {
    const px = lerp(cx, W * 0.76, slide);
    const py = H * 0.62;
    x.fillStyle = 'rgb(245,245,240)';
    x.fillRect(px - W * 0.07, py - H * 0.16, W * 0.14, H * 0.3);
    x.fillStyle = 'rgb(' + Math.round(lerp(40, 140, dev)) + ',' + Math.round(lerp(40, 200, dev)) + ',' + Math.round(lerp(50, 250, dev)) + ')';
    x.fillRect(px - W * 0.055, py - H * 0.13, W * 0.11, H * 0.2);
    if (dev > 0.3) {
      disc(x, px, py - H * 0.05, H * 0.04 * dev, 'rgba(240,200,160,' + dev.toFixed(3) + ')');
      x.fillStyle = 'rgba(240,120,150,' + dev.toFixed(3) + ')';
      x.fillRect(px - W * 0.015, py - H * 0.01, W * 0.03, H * 0.07);
    }
  }
  if (tt < 1.0) disc(x, cx - W * 0.03, H * 0.6, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate light dots burst from the flash
  if (tt > 1.2 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.2) * 0.9 + rnd(i, 1)) % 1;
      const a = rnd(i, 2) * TAU;
      disc(x, cx + W * 0.03 + Math.cos(a) * W * 0.16 * k, H * 0.56 + Math.sin(a) * H * 0.2 * k + H * 0.05 * k, dot(S), 'rgba(255,250,200,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
