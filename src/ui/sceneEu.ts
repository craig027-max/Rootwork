/* Eu (good / well) — a ~7s story scene: a tired, droopy little bear trudges up to a tub of warm water in a dim room; it climbs in, sinks down until only its head shows, its eyes close into happy curves, a contented sigh puff rises and separate round soap bubbles float up and drift; then three pictograms (Euphoria, Eulogy, Euphemism) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, R * 0.04, R * 0.18, 'rgb(250,210,100)');
    line(x, [-R * 0.3, -R * 0.06, -R * 0.36, -R * 0.3], 'rgb(250,210,100)', Math.max(2, R * 0.08));
    line(x, [R * 0.3, -R * 0.06, R * 0.36, -R * 0.3], 'rgb(250,210,100)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(160,160,180)';
    x.fillRect(-R * 0.2, -R * 0.1, R * 0.4, R * 0.38);
    x.beginPath();
    x.arc(0, -R * 0.1, R * 0.2, Math.PI, 0);
    x.fill();
    disc(x, 0, -R * 0.28, R * 0.06, 'rgb(250,150,170)');
  } else {
    disc(x, -R * 0.14, 0, R * 0.12, 'rgb(250,200,160)');
    ell(x, R * 0.16, -R * 0.04, R * 0.16, R * 0.12, 'rgb(240,240,250)');
    disc(x, R * 0.02, R * 0.08, R * 0.04, 'rgb(240,240,250)');
  }
}

const LABELS = ['Euphoria', 'Eulogy', 'Euphemism'];

export const eu: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(28, 60, smooth((tt - 1.6) / 1.6))) + ',' + Math.round(lerp(26, 46, smooth((tt - 1.6) / 1.6))) + ',' + Math.round(lerp(40, 56, smooth((tt - 1.6) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(80,70,90)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const cx = W * 0.5;
  const tubY = H * 0.74;
  const inK = smooth((tt - 0.8) / 0.8);
  const sink = smooth((tt - 1.6) / 0.8);
  const relax = smooth((tt - 2.2) / 0.5);
  // bear: walks in from left, then sits in tub and sinks
  const bxp = lerp(W * 0.2, cx, inK);
  const byp = lerp(H * 0.66, tubY - H * 0.02 + sink * H * 0.04, inK);
  const c = 'rgb(160,110,70)';
  if (inK < 1) ell(x, bxp, byp + H * 0.06, H * 0.08, H * 0.1, c);
  disc(x, bxp, byp - H * 0.08, H * 0.075, c);
  disc(x, bxp - H * 0.06, byp - H * 0.14, H * 0.03, c);
  disc(x, bxp + H * 0.06, byp - H * 0.14, H * 0.03, c);
  for (const s of [-1, 1]) {
    if (relax < 0.5) disc(x, bxp + s * H * 0.03, byp - H * 0.08 + (1 - relax) * H * 0.01, Math.max(1, H * 0.012), 'rgb(30,20,20)');
    else {
      x.strokeStyle = 'rgb(30,20,20)';
      x.lineWidth = Math.max(1.5, H * 0.012);
      x.beginPath();
      x.arc(bxp + s * H * 0.03, byp - H * 0.085, H * 0.015, Math.PI, 0);
      x.stroke();
    }
  }
  ell(x, bxp, byp - H * 0.055, H * 0.025, H * 0.016, 'rgb(220,180,140)');
  // tub (drawn over the bear's body)
  x.fillStyle = 'rgb(235,235,245)';
  x.beginPath();
  x.moveTo(cx - H * 0.3, tubY);
  x.lineTo(cx + H * 0.3, tubY);
  x.quadraticCurveTo(cx + H * 0.28, H * 0.88, cx, H * 0.88);
  x.quadraticCurveTo(cx - H * 0.28, H * 0.88, cx - H * 0.3, tubY);
  x.fill();
  ell(x, cx, tubY, H * 0.3, H * 0.03, 'rgb(150,200,240)');
  for (let i = 0; i < 6; i++) disc(x, cx - H * 0.24 + i * H * 0.095, tubY - H * 0.01, H * 0.035, 'rgb(250,250,255)');
  // sigh puff
  if (relax > 0 && tt < 4.2) ell(x, bxp + H * 0.12, byp - H * 0.2 - relax * H * 0.05, H * 0.05 * relax, H * 0.03 * relax, 'rgba(240,240,250,' + (0.6 * (1 - smooth((tt - 3.6) / 0.6))).toFixed(3) + ')');
  // soap bubbles drifting up, separate rings
  x.strokeStyle = 'rgba(220,240,255,0.8)';
  x.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const k = (tt * 0.22 + rnd(i, 1)) % 1;
    const r = dot(S);
    disc(x, cx + (rnd(i, 2) - 0.5) * W * 0.4 + Math.sin(k * 7 + i) * W * 0.02, tubY - k * H * 0.4, r, 'rgba(220,240,255,' + ((1 - k) * (0.2 + 0.7 * inK)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
