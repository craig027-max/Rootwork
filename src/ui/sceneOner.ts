/* Oner (load) — a ~7s story scene: a camel trudges across dark dunes under a teetering tower of bundles, knees wobbling with every step; it sinks down, the bundles are lifted off one by one, and the camel springs up light and happy as sand puffs fly as separate dots; then three pictograms (Onerous, Onus, Exonerate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(170,175,190)';
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.28);
    x.lineTo(R * 0.3, R * 0.28);
    x.lineTo(R * 0.2, -R * 0.12);
    x.lineTo(-R * 0.2, -R * 0.12);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(170,175,190)';
    x.lineWidth = Math.max(2, R * 0.07);
    x.beginPath();
    x.arc(0, -R * 0.18, R * 0.1, Math.PI, 0);
    x.stroke();
  } else if (kind === 1) {
    disc(x, 0, R * 0.12, R * 0.09, 'rgb(140,200,250)');
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.08, R * 0.18, R * 0.16, R * 0.14);
    x.fillStyle = 'rgb(200,150,100)';
    x.fillRect(-R * 0.22, -R * 0.24, R * 0.44, R * 0.24);
  } else {
    x.fillStyle = 'rgb(200,150,100)';
    x.fillRect(-R * 0.18, -R * 0.34, R * 0.36, R * 0.18);
    line(x, [0, -R * 0.06, 0, R * 0.3], 'rgb(140,220,160)', Math.max(2, R * 0.08));
    line(x, [-R * 0.12, R * 0.04, 0, -R * 0.08, R * 0.12, R * 0.04], 'rgb(140,220,160)', Math.max(2, R * 0.08));
  }
}

const LABELS = ['Onerous', 'Onus', 'Exonerate'];

export const oner: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(26, 60, smooth((tt - 2.6) / 1.4))) + ',' + Math.round(lerp(22, 50, smooth((tt - 2.6) / 1.4))) + ',' + Math.round(lerp(40, 70, smooth((tt - 2.6) / 1.4))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(190,150,100)';
  x.beginPath();
  x.moveTo(0, H * 0.84);
  for (let i = 0; i <= 10; i++) x.lineTo((i / 10) * W, H * 0.84 + Math.sin(i * 1.3) * H * 0.03);
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.closePath();
  x.fill();
  const walk = smooth(tt / 1.6);
  const cx = lerp(W * 0.25, W * 0.5, walk);
  const kneel = smooth((tt - 1.6) / 0.5) * (1 - smooth((tt - 3.2) / 0.4));
  const spring = tt > 3.2 && tt < 3.8 ? Math.sin(((tt - 3.2) / 0.6) * Math.PI) * H * 0.05 : 0;
  const s = H * 0.18;
  const wob = walk < 1 ? Math.sin(tt * 10) * s * 0.08 : 0;
  const legLen = s * lerp(1.1, 0.35, kneel);
  const by = H * 0.86 - legLen - s * 0.3 - spring;
  const c = 'rgb(200,160,110)';
  for (const lx of [-0.6, -0.35, 0.35, 0.6]) line(x, [cx + lx * s, by + s * 0.2, cx + lx * s + (lx > 0 ? wob : -wob), by + s * 0.2 + legLen], c, Math.max(2, s * 0.15));
  ell(x, cx, by, s * 0.85, s * 0.38, c);
  disc(x, cx - s * 0.1, by - s * 0.3, s * 0.32, c);
  line(x, [cx + s * 0.7, by - s * 0.05, cx + s * 1.0, by - s * 0.75], c, Math.max(3, s * 0.25));
  ell(x, cx + s * 1.12, by - s * 0.82, s * 0.25, s * 0.14, c);
  disc(x, cx + s * 1.08, by - s * 0.88, Math.max(1, s * 0.06), 'rgb(30,30,40)');
  // the load: stacked bundles, lifted off one by one
  const cols = ['rgb(180,80,70)', 'rgb(90,120,170)', 'rgb(200,170,80)', 'rgb(120,150,90)'];
  for (let i = 0; i < 4; i++) {
    const off = smooth((tt - 2.2 - i * 0.22) / 0.35);
    const lean = Math.sin(tt * 4) * s * 0.06 * (i + 1) * (1 - kneel);
    const bx = cx - s * 0.1 + lean + off * W * 0.3 * (i % 2 === 0 ? -1 : 1);
    const byy = by - s * 0.55 - (3 - i) * s * 0.0 - i * s * 0.32 - off * H * 0.5;
    if (byy < H * 0.38 && off > 0.3) continue;
    x.fillStyle = cols[i] ?? 'rgb(180,80,70)';
    x.fillRect(bx - s * 0.5, byy - s * 0.3, s * 1.0, s * 0.3);
    line(x, [bx, byy - s * 0.3, bx, byy], 'rgb(90,60,40)', Math.max(1, s * 0.05));
  }
  // sand puffs as separate dots
  if (tt < 4.4) {
    for (let i = 0; i < 16; i++) {
      const k = (tt * 1.2 + rnd(i, 1)) % 1;
      disc(x, cx + (rnd(i, 2) - 0.5) * s * 2.4 + (rnd(i, 3) - 0.5) * W * 0.08 * k, H * 0.86 - k * H * 0.12, dot(S), 'rgba(230,200,150,' + ((1 - k) * 0.8).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
