/* Cav (hollow) — a ~7s story scene: a dark hill with a black opening; bats flutter out, a lantern
   glows inside and lights up a deep chamber with hanging stalactites, and separate drips fall and
   splash; then three pictograms (Cave, Cavity, Concave) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(140,120,100)';
    x.beginPath();
    x.ellipse(0, R * 0.5, R * 0.7, R * 0.95, 0, Math.PI, 0);
    x.fill();
    x.fillStyle = 'rgb(20,15,15)';
    x.beginPath();
    x.ellipse(0, R * 0.5, R * 0.3, R * 0.45, 0, Math.PI, 0);
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(245,245,240)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.4);
    x.quadraticCurveTo(0, -R * 0.65, R * 0.5, -R * 0.4);
    x.lineTo(R * 0.35, R * 0.55);
    x.lineTo(R * 0.1, R * 0.1);
    x.lineTo(-R * 0.1, R * 0.1);
    x.lineTo(-R * 0.35, R * 0.55);
    x.closePath();
    x.fill();
    disc(x, R * 0.12, -R * 0.2, R * 0.13, 'rgb(60,50,50)');
  } else {
    x.strokeStyle = 'rgb(130,200,250)';
    x.lineWidth = Math.max(2, R * 0.16);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.55, -R * 0.35);
    x.quadraticCurveTo(0, R * 0.75, R * 0.55, -R * 0.35);
    x.stroke();
  }
}

function bat(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number): void {
  x.fillStyle = 'rgb(30,25,40)';
  x.beginPath();
  x.moveTo(px, py);
  x.quadraticCurveTo(px - s * 0.5, py - s * 0.6 * flap, px - s, py - s * 0.1);
  x.quadraticCurveTo(px - s * 0.5, py + s * 0.05, px, py + s * 0.25);
  x.quadraticCurveTo(px + s * 0.5, py + s * 0.05, px + s, py - s * 0.1);
  x.quadraticCurveTo(px + s * 0.5, py - s * 0.6 * flap, px, py);
  x.fill();
}

const LABELS = ['Cave', 'Cavity', 'Concave'];

export const cav: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,10,22)';
  x.fillRect(0, 0, W, H);

  const cx = W * 0.3;
  const base = H;
  // the hill and its black mouth
  x.fillStyle = 'rgb(90,78,70)';
  x.beginPath();
  x.ellipse(cx, base, W * 0.28, H * 0.62, 0, Math.PI, 0);
  x.fill();
  const lit = smooth((tt - 2.0) / 0.9);
  const mw = lerp(W * 0.08, W * 0.12, lit);
  const mh = lerp(H * 0.32, H * 0.42, lit);
  x.fillStyle = 'rgb(12,8,10)';
  x.beginPath();
  x.ellipse(cx, base, mw, mh, 0, Math.PI, 0);
  x.fill();
  if (lit > 0.01) {
    glow(x, cx, base - H * 0.12, mh * 1.1, '255,190,90', 0.6 * lit);
    // stalactites
    x.fillStyle = 'rgba(170,150,130,' + lit.toFixed(3) + ')';
    for (let k = 0; k < 4; k++) {
      const sx = cx - mw * 0.6 + k * mw * 0.4;
      const sy = base - mh * Math.sqrt(1 - Math.pow((sx - cx) / mw, 2)) + 1;
      x.beginPath();
      x.moveTo(sx - mw * 0.1, sy);
      x.lineTo(sx, sy + H * (0.08 + rnd(k, 3) * 0.06));
      x.lineTo(sx + mw * 0.1, sy);
      x.fill();
    }
    // the lantern
    const lp = easeBack((tt - 2.0) / 0.5);
    x.fillStyle = 'rgb(255,215,110)';
    x.fillRect(cx - H * 0.035 * lp, base - H * 0.16, H * 0.07 * lp, H * 0.1 * lp);
  }
  // drips: separate drops falling inside, splashing on the floor
  for (let i = 0; i < 30; i++) {
    const st = 2.4 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const dx = cx + (rnd(i, 2) - 0.5) * mw * 1.4;
    const dy = lerp(base - mh * 0.7, base - H * 0.04, Math.min(1, u * 1.3));
    disc(x, dx + (u > 0.77 ? (rnd(i, 4) - 0.5) * H * 0.08 : 0), dy, dot(S), 'rgba(170,220,255,' + (1 - u * 0.5).toFixed(3) + ')');
  }
  // bats flutter out of the dark, across the night
  for (let i = 0; i < 5; i++) {
    const u = (tt - 0.4 - i * 0.22) / 2.4;
    if (u < 0 || u > 1) continue;
    const bx = lerp(cx, W * (0.7 + rnd(i, 6) * 0.3), u);
    const by = lerp(base - H * 0.25, H * (0.35 + rnd(i, 7) * 0.3), u) + Math.sin(u * 12 + i) * H * 0.03;
    bat(x, bx, by, H * 0.07 * (0.6 + u * 0.6), Math.sin(tt * 18 + i));
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
