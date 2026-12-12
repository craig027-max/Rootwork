/* Jur (law) — a ~7s story scene: a big balance scale sits tipped over to one side with a heap of blocks in one pan; a wooden hammer taps the bench with a burst of separate dots, blocks hop across to the other pan and the scale swings level and fair; then three pictograms (Jury, Justice, Juror) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function scale(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, tilt: number): void {
  x.fillStyle = 'rgb(220,180,80)';
  x.fillRect(cx - s * 0.05, cy, s * 0.1, s * 0.9);
  x.fillRect(cx - s * 0.35, cy + s * 0.88, s * 0.7, s * 0.1);
  const dx = Math.cos(tilt) * s;
  const dy = Math.sin(tilt) * s;
  line(x, [cx - dx, cy - dy, cx + dx, cy + dy], 'rgb(240,200,90)', Math.max(2, s * 0.07));
  for (const sgn of [-1, 1]) {
    const px = cx + sgn * dx;
    const py = cy + sgn * dy;
    line(x, [px, py, px - s * 0.25, py + s * 0.4, px + s * 0.25, py + s * 0.4, px, py], 'rgba(240,200,90,0.8)', Math.max(1, s * 0.025));
    x.fillStyle = 'rgb(240,200,90)';
    x.fillRect(px - s * 0.3, py + s * 0.4, s * 0.6, s * 0.06);
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let i = 0; i < 3; i++) disc(x, -R * 0.2 + i * R * 0.2, -R * 0.06, R * 0.09, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(160,110,70)';
    x.fillRect(-R * 0.36, R * 0.04, R * 0.72, R * 0.22);
  } else if (kind === 1) {
    scale(x, 0, -R * 0.2, R * 0.3, 0);
  } else {
    disc(x, 0, -R * 0.14, R * 0.11, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(110,170,240)';
    x.fillRect(-R * 0.14, R * 0.0, R * 0.28, R * 0.3);
    line(x, [R * 0.14, R * 0.04, R * 0.28, -R * 0.3], 'rgb(240,200,160)', Math.max(2, R * 0.08));
  }
}

const LABELS = ['Jury', 'Justice', 'Juror'];

export const jur: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,26,36)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(120,80,60)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const cx = W * 0.42;
  const cy = H * 0.5;
  const s = H * 0.3;
  const fair = smooth((tt - 2.0) / 1.2);
  const wob = Math.sin(tt * 7) * 0.05 * (1 - fair) * (tt > 0.3 ? 1 : 0);
  const tilt = lerp(0.42, 0, fair) + wob + Math.sin((tt - 3.2) * 9) * 0.06 * Math.max(0, 1 - Math.abs(tt - 3.4) * 3);
  scale(x, cx, cy, s, tilt);
  // blocks: four sit in the low pan, two hop across
  const dx = Math.cos(tilt) * s;
  const dy = Math.sin(tilt) * s;
  for (let i = 0; i < 4; i++) {
    const hop = i >= 2 ? smooth((tt - 1.9 - (i - 2) * 0.3) / 0.5) : 0;
    const from = { px: cx + dx + (i % 2 ? 0.12 : -0.12) * s, py: cy + dy + s * 0.4 - (i < 2 ? 1 : 2) * s * 0.18 };
    const to = { px: cx - dx + (i % 2 ? 0.12 : -0.12) * s, py: cy - dy + s * 0.4 - s * 0.18 };
    const bx = lerp(from.px, to.px, hop);
    const by = i < 2 ? cy + dy + s * 0.4 - s * 0.18 : lerp(from.py, to.py, hop) - Math.sin(Math.PI * hop) * s * 0.4;
    x.fillStyle = ['rgb(240,110,100)', 'rgb(110,170,240)', 'rgb(250,200,70)', 'rgb(130,210,130)'][i] ?? 'rgb(240,110,100)';
    x.fillRect(bx - s * 0.1, by, s * 0.2, s * 0.18);
  }
  // the hammer taps the bench
  const hx = W * 0.8;
  const tap = tt > 1.2 && tt < 2.0 ? Math.abs(Math.sin((tt - 1.2) * Math.PI * 2.5)) : 1;
  x.fillStyle = 'rgb(150,100,60)';
  x.fillRect(W * 0.7, H * 0.8, W * 0.2, H * 0.08);
  x.save();
  x.translate(hx + W * 0.05, H * 0.76);
  x.rotate(-0.9 * tap);
  x.fillRect(-W * 0.12, -H * 0.015, W * 0.12, H * 0.03);
  x.fillStyle = 'rgb(120,75,45)';
  x.fillRect(-W * 0.15, -H * 0.06, W * 0.05, H * 0.12);
  x.restore();
  // separate dots burst at each tap and sparkle as it levels
  if (tt > 1.3 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.3) * 1.1 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.05 + 0.9 * rnd(i, 2));
      const ox = i % 2 ? W * 0.75 : cx;
      const oy = i % 2 ? H * 0.8 : cy + H * 0.1;
      disc(x, ox + Math.cos(a) * W * 0.1 * k, oy + Math.sin(a) * H * 0.22 * k, dot(S), 'rgba(255,230,150,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
