/* Press (squeeze) — a ~7s story scene: a round orange sits under a dark lever press, the handle
   comes down, the orange flattens, separate drops of juice fall and the glass beneath fills to the
   brim with a bubble or two; then three pictograms (Express, Pressure, Compress) snap together. No
   words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // an express train nose with speed lines
    x.fillStyle = 'rgb(240,90,80)';
    x.beginPath();
    x.moveTo(-R * 0.4, -R * 0.3);
    x.lineTo(R * 0.25, -R * 0.3);
    x.quadraticCurveTo(R * 0.62, -R * 0.1, R * 0.6, R * 0.25);
    x.lineTo(-R * 0.4, R * 0.25);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(200,230,250)';
    x.fillRect(-R * 0.25, -R * 0.2, R * 0.4, R * 0.18);
    x.strokeStyle = 'rgb(250,250,255)';
    x.lineWidth = Math.max(1.2, R * 0.08);
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      x.moveTo(-R * 0.65, -R * 0.2 + k * R * 0.2);
      x.lineTo(-R * 0.48, -R * 0.2 + k * R * 0.2);
      x.stroke();
    }
  } else if (kind === 1) {
    // a gauge
    disc(x, 0, R * 0.05, R * 0.55, 'rgb(240,240,250)');
    x.strokeStyle = 'rgb(240,90,80)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.moveTo(0, R * 0.05);
    x.lineTo(R * 0.32, -R * 0.25);
    x.stroke();
    disc(x, 0, R * 0.05, R * 0.08, 'rgb(40,40,60)');
  } else {
    // a spring squeezed between two plates
    x.fillStyle = 'rgb(160,150,180)';
    x.fillRect(-R * 0.5, -R * 0.45, R * 1.0, R * 0.12);
    x.fillRect(-R * 0.5, R * 0.33, R * 1.0, R * 0.12);
    x.strokeStyle = 'rgb(250,200,80)';
    x.lineWidth = Math.max(1.4, R * 0.1);
    x.beginPath();
    for (let k = 0; k <= 8; k++) {
      const px = (k % 2 === 0 ? -1 : 1) * R * 0.3;
      const py = -R * 0.33 + (k / 8) * R * 0.66;
      if (k === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
  }
}

const LABELS = ['Express', 'Pressure', 'Compress'];

export const press: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,10,22)';
  x.fillRect(0, 0, W, H);

  const table = H * 0.94;
  x.fillStyle = 'rgb(110,80,55)';
  x.fillRect(0, table, W, H - table);
  const cx = W * 0.2;
  // the press frame
  x.fillStyle = 'rgb(120,120,140)';
  x.fillRect(cx + H * 0.3, H * 0.25, H * 0.06, table - H * 0.25);
  x.fillRect(cx - H * 0.22, H * 0.55, H * 0.58, H * 0.05);
  // the handle and plate come down
  const down = smooth((tt - 1.0) / 0.9);
  const plateY = lerp(H * 0.28, H * 0.42, down);
  x.save();
  x.translate(cx + H * 0.33, H * 0.27);
  x.rotate(lerp(-0.5, 0.35, down));
  x.fillStyle = 'rgb(200,80,70)';
  x.fillRect(-W * 0.3, -H * 0.025, W * 0.3, H * 0.05);
  x.restore();
  x.fillStyle = 'rgb(170,170,190)';
  x.fillRect(cx - H * 0.18, plateY - H * 0.04, H * 0.36, H * 0.04);
  // the orange flattens
  const squash = smooth((tt - 1.5) / 0.4);
  const orH = lerp(H * 0.13, H * 0.05, squash);
  const orW = lerp(H * 0.13, H * 0.2, squash);
  x.fillStyle = 'rgb(250,150,40)';
  x.beginPath();
  x.ellipse(cx, H * 0.55 - orH, orW, orH, 0, 0, Math.PI * 2);
  x.fill();
  // the glass fills
  const gx = cx;
  const gTop = H * 0.68;
  const gW = H * 0.14;
  const fill = smooth((tt - 1.9) / 1.8);
  x.fillStyle = 'rgba(250,170,50,0.95)';
  const lvl = lerp(table, gTop + H * 0.02, fill);
  x.fillRect(gx - gW, lvl, gW * 2, table - lvl);
  x.strokeStyle = 'rgba(220,235,250,0.9)';
  x.lineWidth = Math.max(1.6, 1.6 * S);
  x.beginPath();
  x.moveTo(gx - gW, gTop);
  x.lineTo(gx - gW, table);
  x.lineTo(gx + gW, table);
  x.lineTo(gx + gW, gTop);
  x.stroke();
  // separate juice drops fall from under the press
  for (let i = 0; i < 44; i++) {
    const st = 1.7 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    disc(x, gx + (rnd(i, 2) - 0.5) * H * 0.18, lerp(H * 0.6, lvl, u * u), dot(S), 'rgb(255,190,70)');
  }
  // a couple of bubbles at the brim
  if (fill > 0.9) {
    disc(x, gx - gW * 0.4, gTop + H * 0.02 - Math.sin(tt * 3) * 1.5, H * 0.025, 'rgba(255,230,170,0.9)');
    disc(x, gx + gW * 0.3, gTop + H * 0.03 - Math.sin(tt * 3 + 1) * 1.5, H * 0.02, 'rgba(255,230,170,0.9)');
  }
  // a few spare oranges wait at the side
  for (let k = 0; k < 3; k++) disc(x, W * (0.68 + k * 0.09), table - H * 0.08, H * 0.08, 'rgb(250,150,40)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
