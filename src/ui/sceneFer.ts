/* Fer (carry) — a ~7s story scene: a slumped, empty balloon lies on a dark meadow beside a basket with a cat inside; a burner flame puffs, the balloon swells up round and lifts off, carrying the basket and cat up and across the sky past drifting cloud puffs made of separate dots; then three pictograms (Transfer, Refer, Conifer) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,160,110)';
    x.fillRect(-R * 0.36, -R * 0.08, R * 0.2, R * 0.2);
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(R * 0.16, -R * 0.08, R * 0.2, R * 0.2);
    line(x, [-R * 0.26, -R * 0.14, -R * 0.1, -R * 0.3, R * 0.1, -R * 0.3, R * 0.26, -R * 0.14], 'rgb(250,200,90)', Math.max(1.5, R * 0.06));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,120,110)';
    x.fillRect(R * 0.02, -R * 0.26, R * 0.3, R * 0.44);
    x.fillStyle = 'rgb(250,240,220)';
    x.fillRect(R * 0.06, -R * 0.22, R * 0.04, R * 0.36);
    line(x, [-R * 0.34, R * 0.0, -R * 0.06, R * 0.0], 'rgb(250,200,90)', Math.max(2, R * 0.08));
    line(x, [-R * 0.16, -R * 0.1, -R * 0.04, 0, -R * 0.16, R * 0.1], 'rgb(250,200,90)', Math.max(2, R * 0.08));
  } else {
    x.fillStyle = 'rgb(80,170,90)';
    x.beginPath();
    x.moveTo(-R * 0.08, R * 0.22);
    x.lineTo(-R * 0.36, R * 0.22);
    x.lineTo(-R * 0.22, -R * 0.32);
    x.closePath();
    x.fill();
    ell(x, R * 0.2, R * 0.0, R * 0.12, R * 0.2, 'rgb(170,110,60)');
    for (let i = 0; i < 3; i++) line(x, [R * 0.1, -R * 0.1 + i * R * 0.1, R * 0.3, -R * 0.06 + i * R * 0.1], 'rgb(120,75,40)', Math.max(1, R * 0.04));
  }
}

const LABELS = ['Transfer', 'Refer', 'Conifer'];

export const fer: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(16, 60, smooth((tt - 1.4) / 2))) + ',' + Math.round(lerp(20, 110, smooth((tt - 1.4) / 2))) + ',' + Math.round(lerp(40, 170, smooth((tt - 1.4) / 2))) + ')';
  x.fillRect(0, 0, W, H);

  // cloud puffs of separate dots
  for (let c = 0; c < 2; c++) {
    const ccx = ((W * (0.3 + 0.5 * c) - tt * W * 0.03) % W + W) % W;
    for (let i = 0; i < 9; i++) disc(x, ccx + (rnd(i + c * 9, 1) - 0.5) * W * 0.12, H * (0.5 + 0.12 * c) + (rnd(i + c * 9, 2) - 0.5) * H * 0.1, dot(S), 'rgba(240,245,255,0.75)');
  }
  x.fillStyle = 'rgb(60,110,60)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const fill = smooth((tt - 0.6) / 1.2);
  const lift = smooth((tt - 1.8) / 2.2);
  const bx = lerp(W * 0.3, W * 0.92, lift);
  const by = lerp(H * 0.82, H * 0.74, lift);
  // basket with cat
  x.fillStyle = 'rgb(170,120,70)';
  x.fillRect(bx - W * 0.03, by, W * 0.06, H * 0.06);
  disc(x, bx, by - H * 0.02, H * 0.035, 'rgb(240,160,80)');
  x.fillStyle = 'rgb(240,160,80)';
  for (const sx of [-1, 1]) {
    x.beginPath();
    x.moveTo(bx + sx * H * 0.03, by - H * 0.03);
    x.lineTo(bx + sx * H * 0.015, by - H * 0.075);
    x.lineTo(bx + sx * H * 0.0, by - H * 0.045);
    x.closePath();
    x.fill();
  }
  // burner puff
  if (tt > 0.5 && tt < 3.6) {
    const fl = 0.6 + 0.4 * Math.abs(Math.sin(tt * 9));
    ell(x, bx, by - H * 0.1, W * 0.01 * fl, H * 0.04 * fl, 'rgb(250,180,60)');
  }
  // balloon: slumped heap swelling into a round envelope above the basket
  const rx = lerp(W * 0.06, W * 0.07, fill);
  const ry = lerp(H * 0.04, H * 0.2, fill);
  const ex = lerp(bx + W * 0.08, bx, fill);
  const ey = lerp(by + H * 0.04, by - H * 0.32, fill);
  ell(x, ex, ey, rx, ry, 'rgb(240,90,90)');
  ell(x, ex, ey, rx * 0.4, ry, 'rgb(250,210,90)');
  if (fill > 0.5) for (const sx of [-1, 1]) line(x, [bx + sx * W * 0.025, by, ex + sx * rx * 0.7, ey + ry * 0.7], 'rgb(120,90,60)', Math.max(1, H * 0.01));

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
