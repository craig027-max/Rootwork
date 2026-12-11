/* Intra (within) — a ~7s story scene: a plain dark wooden box sits on a table; its lid creaks open and a soft glow spills out, showing a tiny snow globe world inside — a little house and tree — with snow falling only inside the glass as separate dots; then three pictograms (Intramural, Intranet, Intravenous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(200,170,140)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.strokeRect(-R * 0.42, -R * 0.32, R * 0.84, R * 0.7);
    disc(x, 0, R * 0.05, R * 0.16, 'rgb(250,150,60)');
    x.strokeStyle = 'rgb(140,80,40)';
    x.lineWidth = Math.max(1, R * 0.04);
    x.beginPath();
    x.moveTo(-R * 0.16, R * 0.05);
    x.lineTo(R * 0.16, R * 0.05);
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(130,200,250)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.beginPath();
    x.arc(0, 0, R * 0.45, 0, Math.PI * 2);
    x.stroke();
    const pts: [number, number][] = [[-R * 0.2, -R * 0.15], [R * 0.22, -R * 0.12], [0, R * 0.22]];
    x.beginPath();
    x.moveTo(pts[0]?.[0] ?? 0, pts[0]?.[1] ?? 0);
    for (const p of pts) x.lineTo(p[0], p[1]);
    x.closePath();
    x.stroke();
    for (const p of pts) {
      x.fillStyle = 'rgb(220,225,240)';
      x.fillRect(p[0] - R * 0.1, p[1] - R * 0.07, R * 0.2, R * 0.14);
    }
  } else {
    x.fillStyle = 'rgba(200,230,255,0.9)';
    x.fillRect(-R * 0.2, -R * 0.48, R * 0.4, R * 0.42);
    x.fillStyle = 'rgb(120,190,250)';
    x.fillRect(-R * 0.2, -R * 0.3, R * 0.4, R * 0.24);
    x.strokeStyle = 'rgb(200,210,225)';
    x.lineWidth = Math.max(1.4, R * 0.05);
    x.beginPath();
    x.moveTo(0, -R * 0.06);
    x.quadraticCurveTo(R * 0.05, R * 0.3, R * 0.35, R * 0.4);
    x.stroke();
  }
}

const LABELS = ['Intramural', 'Intranet', 'Intravenous'];

export const intra: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,14,24)';
  x.fillRect(0, 0, W, H);

  const table = H * 0.88;
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(W * 0.15, table, W * 0.7, H * 0.06);
  const bx = W * 0.5;
  const bw = W * 0.3;
  const bh = H * 0.3;
  const open = smooth((tt - 0.8) / 0.8);
  const glow = smooth((tt - 1.2) / 0.8);
  if (glow > 0) disc(x, bx, table - bh - H * 0.02, H * 0.22 * glow, 'rgba(250,220,150,' + (0.22 * glow).toFixed(3) + ')');
  // the globe inside rises a little as the lid opens
  const gy = table - bh * 0.65 - glow * H * 0.05;
  const gr = H * 0.16;
  if (open > 0.2) {
    disc(x, bx, gy, gr, 'rgba(170,210,250,0.35)');
    x.save();
    x.beginPath();
    x.arc(bx, gy, gr, 0, Math.PI * 2);
    x.clip();
    x.fillStyle = 'rgb(235,240,250)';
    x.fillRect(bx - gr, gy + gr * 0.4, gr * 2, gr);
    x.fillStyle = 'rgb(220,190,150)';
    x.fillRect(bx - gr * 0.5, gy - gr * 0.05, gr * 0.5, gr * 0.45);
    x.fillStyle = 'rgb(200,80,80)';
    x.beginPath();
    x.moveTo(bx - gr * 0.6, gy - gr * 0.05);
    x.lineTo(bx - gr * 0.25, gy - gr * 0.4);
    x.lineTo(bx + gr * 0.1, gy - gr * 0.05);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(60,140,80)';
    x.beginPath();
    x.moveTo(bx + gr * 0.45, gy - gr * 0.45);
    x.lineTo(bx + gr * 0.7, gy + gr * 0.4);
    x.lineTo(bx + gr * 0.2, gy + gr * 0.4);
    x.closePath();
    x.fill();
    // snow: separate dots falling only inside the glass
    for (let i = 0; i < 30; i++) {
      const ph = ((still ? 0.3 : tt * 0.35) + rnd(i, 1)) % 1;
      const on = smooth((tt - 1.4 - rnd(i, 2) * 0.6) / 0.3);
      if (on <= 0) continue;
      disc(x, bx + (rnd(i, 3) - 0.5) * gr * 1.8, lerp(gy - gr, gy + gr * 0.5, ph), dot(S), 'rgba(255,255,255,' + (0.9 * on).toFixed(3) + ')');
    }
    x.restore();
  }
  // the box front and the opening lid
  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(bx - bw / 2, table - bh * 0.45, bw, bh * 0.45);
  const lidX = bx - bw / 2 + open * bw * 0.75;
  const lidY = table - bh * 0.45 - H * 0.05 - Math.sin(open * Math.PI) * H * 0.05;
  x.fillStyle = 'rgb(150,105,70)';
  x.fillRect(lidX, lidY, bw, H * 0.05);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
