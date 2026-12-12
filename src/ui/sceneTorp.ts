/* Torp (numb / stiff / dull) — a ~7s story scene: a round grey koala sits stiff and sleepy on a gum-tree branch with eyes shut; a butterfly flutters down and lands on its big nose; the koala slowly, slowly cracks its eyes open and crosses them, and its paw starts creeping up in slow motion, but the butterfly lifts off before the paw arrives and the koala gives a slow sleepy smile while separate pollen dots drift; then three pictograms (Torpid, Torpor, Torpedo) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    line(x, [0, 0, R * 0.06, -R * 0.06, R * 0.12, 0, R * 0.14, R * 0.08, R * 0.04, R * 0.16, -R * 0.1, R * 0.12, -R * 0.18, 0, -R * 0.12, -R * 0.16, R * 0.08, -R * 0.22, R * 0.24, -R * 0.08], 'rgb(220,170,110)', Math.max(2, R * 0.06));
    line(x, [-R * 0.3, R * 0.26, R * 0.3, R * 0.26], 'rgb(150,200,140)', Math.max(2, R * 0.06));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,220,120)';
    x.beginPath();
    x.arc(0, 0, R * 0.26, Math.PI * 0.5, Math.PI * 1.5);
    x.arc(R * 0.1, 0, R * 0.2, Math.PI * 1.5, Math.PI * 0.5, true);
    x.fill();
    disc(x, R * 0.2, -R * 0.18, R * 0.04, 'rgb(240,220,120)');
  } else {
    ell(x, 0, R * 0.04, R * 0.32, R * 0.12, 'rgb(130,160,220)');
    line(x, [-R * 0.1, -R * 0.06, -R * 0.1, -R * 0.2, R * 0.0, -R * 0.2], 'rgb(130,160,220)', Math.max(2, R * 0.06));
    for (let i = 0; i < 3; i++) disc(x, -R * 0.4 - i * R * 0.06, R * 0.04 - (i % 2) * R * 0.08, R * 0.035, 'rgb(220,240,255)');
  }
}

const LABELS = ['Torpid', 'Torpor', 'Torpedo'];

export const torp: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(150, 190, smooth((tt - 3) / 1.4))) + ',' + Math.round(lerp(190, 215, smooth((tt - 3) / 1.4))) + ',' + Math.round(lerp(170, 170, smooth((tt - 3) / 1.4))) + ')';
  x.fillRect(0, 0, W, H);

  const cx = W * 0.5;
  const br = H * 0.88;
  line(x, [W * 0.08, br, W * 0.92, br], 'rgb(120,90,70)', Math.max(4, H * 0.045));
  for (const [lx, ly] of [[0.14, 0.62], [0.86, 0.6], [0.22, 0.74], [0.78, 0.72]] as const) {
    ell(x, W * lx, H * ly, H * 0.1, H * 0.04, 'rgb(120,170,110)');
  }
  const sway = Math.sin(tt * 1.2) * H * 0.003;
  const gc = 'rgb(150,155,165)';
  ell(x, cx, H * 0.76, H * 0.15, H * 0.16 + sway, gc);
  ell(x, cx, H * 0.8, H * 0.09, H * 0.1, 'rgb(205,208,215)');
  // slow paw
  const paw = smooth((tt - 2.0) / 1.6);
  line(x, [cx + H * 0.11, H * 0.74, lerp(cx + H * 0.15, cx + H * 0.03, paw), lerp(H * 0.8, H * 0.62, paw)], gc, Math.max(4, H * 0.045));
  line(x, [cx - H * 0.11, H * 0.74, cx - H * 0.15, H * 0.82], gc, Math.max(4, H * 0.045));
  // ears and head
  disc(x, cx - H * 0.12, H * 0.47, H * 0.07, gc);
  disc(x, cx + H * 0.12, H * 0.47, H * 0.07, gc);
  disc(x, cx - H * 0.12, H * 0.47, H * 0.04, 'rgb(230,200,205)');
  disc(x, cx + H * 0.12, H * 0.47, H * 0.04, 'rgb(230,200,205)');
  disc(x, cx, H * 0.55, H * 0.12, gc);
  ell(x, cx, H * 0.585, H * 0.032, H * 0.045, 'rgb(40,35,40)');
  // eyes: shut, then slowly open and cross, then droop again
  const open = smooth((tt - 1.6) / 1.2) * (1 - smooth((tt - 3.8) / 0.8));
  const cross = tt > 1.8 && tt < 2.9 ? H * 0.012 : 0;
  for (const s of [-1, 1]) {
    const ex = cx + s * H * 0.06;
    if (open < 0.1) line(x, [ex - H * 0.02, H * 0.535, ex + H * 0.02, H * 0.535], 'rgb(40,35,40)', Math.max(1.5, H * 0.012));
    else {
      disc(x, ex, H * 0.535, H * 0.02 * open, 'rgb(250,250,250)');
      disc(x, ex - s * cross, H * 0.535, H * 0.01 * open + 0.4, 'rgb(30,25,30)');
    }
  }
  if (tt > 3.8) {
    x.strokeStyle = 'rgb(40,35,40)';
    x.lineWidth = Math.max(1.2, H * 0.01);
    x.beginPath();
    x.arc(cx, H * 0.605, H * 0.03 * smooth((tt - 3.8) / 0.6), 0.2, Math.PI - 0.2);
    x.stroke();
  }
  // butterfly: arrive, land on the nose, lift off
  const arrive = smooth((tt - 0.4) / 1.0);
  const leave = smooth((tt - 2.9) / 0.8);
  const nx = cx;
  const ny = H * 0.55;
  const bx = lerp(W * 0.92, nx, arrive) + leave * W * 0.2;
  const by = lerp(H * 0.4, ny - H * 0.04, arrive) - leave * H * 0.1 + (arrive < 1 ? Math.sin(tt * 6) * H * 0.02 : 0);
  if (leave < 1 && tt < 3.8) {
    const fl = tt > 1.4 && tt < 2.9 ? 0.5 + 0.5 * Math.sin(tt * 3) : Math.abs(Math.sin(tt * 14));
    ell(x, bx - H * 0.025, by, H * 0.03 * fl + 0.6, H * 0.035, 'rgb(250,150,70)');
    ell(x, bx + H * 0.025, by, H * 0.03 * fl + 0.6, H * 0.035, 'rgb(250,150,70)');
    line(x, [bx, by - H * 0.025, bx, by + H * 0.025], 'rgb(60,40,40)', Math.max(1.2, H * 0.01));
  }
  // pollen dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.15 + rnd(i, 1)) % 1;
    disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02, H * (0.9 - 0.5 * k), dot(S), 'rgba(250,240,170,' + (0.8 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
