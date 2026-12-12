/* Morph (shape · form) — a ~7s story scene: a green caterpillar inches along a twig; it curls up and wraps itself into a cocoon that wiggles, then the cocoon splits and a bright butterfly unfolds its wings and flutters off, leaving separate shimmer dots; then three pictograms (Metamorphosis, Morphology, Amorphous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    for (let i = 0; i < 3; i++) disc(x, -R * 0.36 + i * R * 0.12, R * 0.18, R * 0.07, 'rgb(120,200,90)');
    line(x, [-R * 0.05, R * 0.18, R * 0.08, R * 0.18], 'rgb(220,225,240)', Math.max(1.2, R * 0.05));
    ell(x, R * 0.22, R * 0.02, R * 0.12, R * 0.2, 'rgb(240,140,200)');
    ell(x, R * 0.36, R * 0.02, R * 0.08, R * 0.14, 'rgb(250,200,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(120,200,250)';
    x.beginPath();
    x.moveTo(0, -R * 0.36);
    x.lineTo(R * 0.34, R * 0.28);
    x.lineTo(-R * 0.34, R * 0.28);
    x.closePath();
    x.fill();
    disc(x, R * 0.24, -R * 0.2, R * 0.12, 'rgb(250,180,90)');
    x.fillStyle = 'rgb(140,220,140)';
    x.fillRect(-R * 0.42, -R * 0.38, R * 0.24, R * 0.24);
  } else {
    x.fillStyle = 'rgb(180,160,230)';
    x.beginPath();
    x.moveTo(-R * 0.3, 0);
    x.quadraticCurveTo(-R * 0.4, -R * 0.36, 0, -R * 0.26);
    x.quadraticCurveTo(R * 0.42, -R * 0.36, R * 0.3, R * 0.06);
    x.quadraticCurveTo(R * 0.2, R * 0.4, -R * 0.06, R * 0.3);
    x.quadraticCurveTo(-R * 0.36, R * 0.34, -R * 0.3, 0);
    x.fill();
  }
}

const LABELS = ['Metamorphosis', 'Morphology', 'Amorphous'];

export const morpho: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,32,30)';
  x.fillRect(0, 0, W, H);

  const twigY = H * 0.62;
  line(x, [W * 0.08, twigY, W * 0.7, twigY - H * 0.04], 'rgb(120,85,55)', Math.max(3, H * 0.035));
  ell(x, W * 0.66, twigY - H * 0.07, W * 0.04, H * 0.05, 'rgb(70,150,70)');
  const hang = W * 0.46;
  // stage 1: crawl (0-1.2); stage 2: cocoon (1.2-2.6); stage 3: butterfly (2.6+)
  if (tt < 1.2) {
    const k = smooth(tt / 1.2);
    const bx = lerp(W * 0.15, hang, k);
    for (let i = 0; i < 6; i++) {
      const hump = Math.max(0, Math.sin(tt * 8 - i)) * H * 0.025;
      disc(x, bx - i * W * 0.022, twigY - H * 0.04 - hump, H * 0.03, i === 0 ? 'rgb(90,180,70)' : 'rgb(120,200,90)');
    }
  } else if (tt < 2.6) {
    const wig = Math.sin(tt * 18) * 0.12 * smooth((tt - 1.8) / 0.3);
    x.save();
    x.translate(hang, twigY);
    x.rotate(wig);
    line(x, [0, 0, 0, H * 0.04], 'rgb(200,190,160)', Math.max(1, H * 0.01));
    ell(x, 0, H * 0.13, H * 0.05, H * lerp(0.03, 0.1, smooth((tt - 1.2) / 0.4)), 'rgb(200,180,120)');
    x.restore();
  } else {
    // split cocoon left hanging
    line(x, [hang, twigY, hang, twigY + H * 0.04], 'rgb(200,190,160)', Math.max(1, H * 0.01));
    ell(x, hang, twigY + H * 0.12, H * 0.035, H * 0.07, 'rgb(170,150,100)');
    const fly = smooth((tt - 3.0) / 1.2);
    const bx = lerp(hang, W * 0.78, fly);
    const by = lerp(twigY + H * 0.1, H * 0.48, fly) + Math.sin(tt * 6) * H * 0.02 * fly;
    const open2 = smooth((tt - 2.6) / 0.4);
    const flap = 0.6 + 0.4 * Math.abs(Math.sin(tt * 10 * (fly > 0 ? 1 : 0.3)));
    for (const s of [-1, 1]) {
      ell(x, bx + s * H * 0.06 * open2 * flap, by - H * 0.03, H * 0.06 * open2 * flap, H * 0.07, 'rgb(240,120,190)');
      ell(x, bx + s * H * 0.045 * open2 * flap, by + H * 0.04, H * 0.04 * open2 * flap, H * 0.045, 'rgb(250,190,80)');
    }
    ell(x, bx, by, H * 0.012, H * 0.06, 'rgb(40,30,40)');
    for (let i = 0; i < 24; i++) {
      const k = tt - 3.0 - i * 0.05;
      if (k < 0 || k > 1.2) continue;
      const q = smooth((tt - 3.0 - k) / 1.2);
      disc(x, lerp(hang, W * 0.78, q) + (rnd(i, 1) - 0.5) * W * 0.04, lerp(twigY + H * 0.1, H * 0.48, q) + (rnd(i, 2) - 0.5) * H * 0.06, dot(S), 'rgba(255,220,240,' + (1 - k / 1.2).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
