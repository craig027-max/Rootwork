/* Proto (first) — a ~7s story scene: a fluffy baby bird stands on the edge of its nest high in a tree at sunrise, wobbling; its parent flutters nearby, the little one flaps its tiny wings, takes a brave hop off the edge, dips down, then catches the air and flies its very first loop, landing on a branch beside the parent while separate fluff-feather dots float; then three pictograms (Prototype, Protocol, Protagonist) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(90,140,220)';
    x.fillRect(-R * 0.3, -R * 0.24, R * 0.6, R * 0.48);
    disc(x, 0, 0, R * 0.12, 'rgb(220,235,255)');
    disc(x, 0, 0, R * 0.05, 'rgb(90,140,220)');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      line(x, [Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12, Math.cos(a) * R * 0.18, Math.sin(a) * R * 0.18], 'rgb(220,235,255)', Math.max(2, R * 0.05));
    }
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) {
      line(x, [-R * 0.26, -R * 0.2 + i * R * 0.2, -R * 0.18, -R * 0.12 + i * R * 0.2, -R * 0.06, -R * 0.28 + i * R * 0.2], 'rgb(120,220,140)', Math.max(2, R * 0.05));
      line(x, [R * 0.02, -R * 0.18 + i * R * 0.2, R * 0.3, -R * 0.18 + i * R * 0.2], 'rgb(220,220,230)', Math.max(2, R * 0.05));
    }
  } else {
    x.fillStyle = 'rgba(255,240,170,0.5)';
    x.beginPath();
    x.moveTo(0, -R * 0.34);
    x.lineTo(-R * 0.24, R * 0.28);
    x.lineTo(R * 0.24, R * 0.28);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.02, R * 0.08, 'rgb(250,200,160)');
    ell(x, 0, R * 0.2, R * 0.1, R * 0.08, 'rgb(240,120,120)');
  }
}

const LABELS = ['Prototype', 'Protocol', 'Protagonist'];

export const proto: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(50, 120, smooth((tt - 1) / 2.5))) + ',' + Math.round(lerp(40, 140, smooth((tt - 1) / 2.5))) + ',' + Math.round(lerp(70, 190, smooth((tt - 1) / 2.5))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.86, H * 0.85, H * 0.12 + smooth(tt / 3) * H * 0.04, 'rgb(255,190,110)');
  // tree trunk and branches
  line(x, [W * 0.2, H, W * 0.21, H * 0.45], 'rgb(100,70,50)', Math.max(6, H * 0.07));
  line(x, [W * 0.21, H * 0.62, W * 0.38, H * 0.6], 'rgb(100,70,50)', Math.max(3, H * 0.03));
  line(x, [W * 0.2, H * 0.78, W * 0.62, H * 0.74], 'rgb(100,70,50)', Math.max(3, H * 0.03));
  // nest
  ell(x, W * 0.33, H * 0.6, H * 0.1, H * 0.04, 'rgb(150,110,70)');
  // parent on the lower branch
  const px = W * 0.56;
  const py = H * 0.69;
  ell(x, px, py, H * 0.05, H * 0.04, 'rgb(90,140,210)');
  disc(x, px + H * 0.04, py - H * 0.035, H * 0.025, 'rgb(90,140,210)');
  disc(x, px + H * 0.05, py - H * 0.04, Math.max(1, H * 0.008), 'rgb(20,20,20)');
  // baby: wobble, hop, dip, loop, land beside parent
  const hopT = 1.6;
  let bx = W * 0.33;
  let by = H * 0.55 + (tt < hopT ? Math.sin(tt * 6) * H * 0.008 : 0);
  if (tt >= hopT) {
    const k = Math.min(1, (tt - hopT) / 1.6);
    const loopA = k * TAU;
    bx = lerp(W * 0.33, px - H * 0.12, k) + Math.sin(loopA) * H * 0.12 * (1 - k * 0.5);
    by = lerp(H * 0.55, py - H * 0.02, k) + H * 0.08 * Math.sin(Math.PI * Math.min(1, k * 2.5)) - Math.sin(loopA) * H * 0.06 * (1 - k);
  }
  const flap = tt > 1.0 && tt < 3.3 ? Math.sin(tt * 18) : 0;
  disc(x, bx, by, H * 0.035, 'rgb(240,220,170)');
  disc(x, bx + H * 0.025, by - H * 0.03, H * 0.022, 'rgb(240,220,170)');
  disc(x, bx + H * 0.033, by - H * 0.034, Math.max(1, H * 0.007), 'rgb(20,20,20)');
  for (const s of [-1, 1]) line(x, [bx, by - H * 0.01, bx - H * 0.04, by - H * 0.01 + s * H * 0.03 * flap - H * 0.01], 'rgb(230,200,150)', Math.max(2, H * 0.016));
  // fluff dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.2 + rnd(i, 1)) % 1;
    disc(x, W * (0.1 + 0.8 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02, H * (0.4 + 0.5 * k), dot(S), 'rgba(250,245,225,' + (0.7 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
