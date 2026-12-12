/* Derm (skin) — a ~7s story scene: a dull, dusty-looking snake lies coiled on a rock; it wriggles forward and its old pale skin peels away behind it like a sock, showing bright shiny green scales, while separate dust-flake dots drift off; then three pictograms (Dermatology, Epidermis, Hypodermic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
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
    disc(x, -R * 0.06, -R * 0.06, R * 0.24, 'rgb(240,200,170)');
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.beginPath();
    x.arc(R * 0.14, R * 0.12, R * 0.16, 0, TAU);
    x.stroke();
    line(x, [R * 0.25, R * 0.24, R * 0.4, R * 0.4], 'rgb(200,150,90)', Math.max(1.6, R * 0.08));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,200,170)';
    x.fillRect(-R * 0.4, -R * 0.3, R * 0.8, R * 0.18);
    x.fillStyle = 'rgb(230,150,140)';
    x.fillRect(-R * 0.4, -R * 0.12, R * 0.8, R * 0.22);
    x.fillStyle = 'rgb(250,230,180)';
    x.fillRect(-R * 0.4, R * 0.1, R * 0.8, R * 0.22);
  } else {
    x.fillStyle = 'rgb(200,220,240)';
    x.fillRect(-R * 0.32, -R * 0.08, R * 0.5, R * 0.16);
    line(x, [R * 0.18, 0, R * 0.42, 0], 'rgb(220,225,240)', Math.max(1, R * 0.04));
    line(x, [-R * 0.32, 0, -R * 0.42, 0], 'rgb(150,160,180)', Math.max(2, R * 0.1));
  }
}

const LABELS = ['Dermatology', 'Epidermis', 'Hypodermic'];

export const derm: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(36,30,24)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(180,150,100)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  ell(x, W * 0.3, H * 0.86, W * 0.18, H * 0.07, 'rgb(130,120,110)');
  const crawl = smooth((tt - 1.0) / 2.2);
  const n = 14;
  const headX = lerp(W * 0.36, W * 0.82, crawl);
  const seg = W * 0.03;
  // the shed skin left behind (pale, hollow)
  if (crawl > 0.05) {
    for (let i = 0; i < n; i++) {
      const sx = W * 0.36 - i * seg + (crawl > 0.5 ? 0 : 0);
      const sy = H * 0.8 + Math.sin(i * 0.9) * H * 0.02;
      const on = smooth((crawl * n - i * 0.6) / 1.5);
      if (on <= 0) continue;
      x.strokeStyle = 'rgba(225,215,190,' + (0.8 * on).toFixed(3) + ')';
      x.lineWidth = Math.max(1, H * 0.01);
      x.beginPath();
      x.arc(sx, sy, H * 0.032, 0, TAU);
      x.stroke();
    }
  }
  // the snake body: dull until it slides out, then bright
  for (let i = n - 1; i >= 0; i--) {
    const sx = headX - i * seg;
    const sy = H * 0.8 + Math.sin(i * 0.9 - tt * 4 * (crawl > 0 && crawl < 1 ? 1 : 0)) * H * 0.025;
    const fresh = smooth((sx - W * 0.36) / (W * 0.04));
    const c = fresh > 0.5 ? (i % 2 ? 'rgb(70,200,90)' : 'rgb(110,230,110)') : 'rgb(150,145,120)';
    disc(x, sx, sy, H * 0.035, c);
  }
  disc(x, headX + W * 0.02, H * 0.79, H * 0.045, 'rgb(80,210,100)');
  disc(x, headX + W * 0.03, H * 0.775, H * 0.01, 'rgb(20,20,20)');
  if (Math.sin(tt * 6) > 0.6) line(x, [headX + W * 0.05, H * 0.8, headX + W * 0.075, H * 0.8], 'rgb(220,60,80)', Math.max(1, H * 0.01));
  for (let i = 0; i < 26; i++) {
    const k = ((still ? 0.4 : tt * 0.5) + rnd(i, 1)) % 1;
    if (crawl <= 0) continue;
    disc(x, W * (0.1 + 0.3 * rnd(i, 2)) + k * W * 0.04, H * 0.78 - k * H * 0.3, dot(S), 'rgba(230,220,200,' + (0.7 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
