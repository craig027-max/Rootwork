/* Part (share) — a ~7s story scene: a round pie sits under a cloche in the dark; the cover lifts, a knife sweeps through, and four slices glide out to four plates, with separate crumbs; then three pictograms (Partial, Particle, Partner) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(230,170,90)';
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, R * 0.55, -Math.PI * 0.25, Math.PI * 1.25);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.16, 'rgb(250,210,90)');
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    x.ellipse(0, 0, R * 0.6, R * 0.22, 0.5, 0, Math.PI * 2);
    x.stroke();
    x.beginPath();
    x.ellipse(0, 0, R * 0.6, R * 0.22, -0.5, 0, Math.PI * 2);
    x.stroke();
  } else {
    disc(x, -R * 0.3, -R * 0.25, R * 0.17, 'rgb(250,200,150)');
    disc(x, R * 0.3, -R * 0.25, R * 0.17, 'rgb(200,150,110)');
    x.fillStyle = 'rgb(120,180,240)';
    x.fillRect(-R * 0.5, -R * 0.02, R * 0.4, R * 0.5);
    x.fillStyle = 'rgb(240,140,90)';
    x.fillRect(R * 0.1, -R * 0.02, R * 0.4, R * 0.5);
    disc(x, 0, R * 0.12, R * 0.12, 'rgb(250,220,170)');
  }
}

const LABELS = ['Partial', 'Particle', 'Partner'];

export const part: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,18,26)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const cx = W * 0.5;
  const cy = H * 0.72;
  const r = H * 0.2;
  x.fillStyle = 'rgb(70,50,40)';
  x.fillRect(W * 0.05, floor - H * 0.05, W * 0.9, H * 0.05);
  const plates = [W * 0.12, W * 0.28, W * 0.72, W * 0.88];
  for (const px of plates) {
    x.fillStyle = 'rgb(230,235,245)';
    x.beginPath();
    x.ellipse(px, floor - H * 0.08, W * 0.06, H * 0.05, 0, 0, Math.PI * 2);
    x.fill();
  }
  const go = smooth((tt - 2.0) / 1.3);
  for (let k = 0; k < 4; k++) {
    const a0 = -Math.PI / 2 + k * Math.PI / 2;
    const mx = cx + ((plates[k] ?? cx) - cx) * go;
    const my = cy + (floor - H * 0.12 - cy) * go;
    x.fillStyle = 'rgb(230,170,90)';
    x.beginPath();
    x.moveTo(mx, my);
    x.arc(mx, my, r * (1 - 0.35 * go), a0 + 0.04, a0 + Math.PI / 2 - 0.04);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(200,60,90)';
    x.beginPath();
    x.arc(mx, my, r * (1 - 0.35 * go) * 0.55, a0 + 0.2, a0 + Math.PI / 2 - 0.2);
    x.lineTo(mx, my);
    x.fill();
  }
  // the knife sweeps across before the slices part
  const cut = smooth((tt - 1.0) / 0.9);
  if (cut > 0 && cut < 1) {
    x.fillStyle = 'rgb(220,225,235)';
    x.fillRect(cx - r * 1.3 + cut * r * 2.6, cy - r * 1.2, W * 0.012, r * 1.5);
  }
  // the cover lifts away at the start
  const lift = smooth((tt - 0.4) / 0.6);
  if (lift < 1) {
    x.fillStyle = 'rgba(160,170,190,' + (1 - lift).toFixed(3) + ')';
    x.beginPath();
    x.arc(cx, cy + r * 0.2 - lift * H * 0.3, r * 1.15, Math.PI, 0);
    x.fill();
  }
  // crumbs: separate dots
  for (let i = 0; i < 36; i++) {
    const st = 1.1 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const d = r * (0.6 + rnd(i, 3) * 1.4) * u;
    disc(x, cx + Math.cos(a) * d * 1.8, cy + Math.sin(a) * d * 0.6 + u * H * 0.06, dot(S), 'rgba(240,200,140,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
