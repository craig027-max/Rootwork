/* Salv (save) — a ~7s story scene: on a moonlit beach a small sea turtle lies stuck upside down, flippers waving helplessly; a kid's gentle hands lift it, turn it the right way up and set it down, and the turtle scoots across the sand into the waves as separate foam dots sparkle; then three pictograms (Salvage, Salvation, Savior) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(200,150,100)';
    x.fillRect(-R * 0.22, -R * 0.02, R * 0.44, R * 0.24);
    line(x, [0, -R * 0.02, 0, -R * 0.3], 'rgb(200,200,210)', Math.max(1.5, R * 0.05));
    line(x, [-R * 0.12, -R * 0.3, R * 0.12, -R * 0.3], 'rgb(200,200,210)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(240,90,80)';
    x.lineWidth = Math.max(3, R * 0.12);
    x.beginPath();
    x.arc(0, 0, R * 0.24, 0, TAU);
    x.stroke();
    x.strokeStyle = 'rgb(250,250,250)';
    for (let i = 0; i < 4; i++) {
      x.beginPath();
      x.arc(0, 0, R * 0.24, (i * Math.PI) / 2 - 0.2, (i * Math.PI) / 2 + 0.2);
      x.stroke();
    }
  } else {
    x.fillStyle = 'rgb(240,200,160)';
    x.beginPath();
    x.ellipse(0, R * 0.14, R * 0.3, R * 0.12, 0, 0, Math.PI);
    x.fill();
    disc(x, 0, -R * 0.06, R * 0.12, 'rgb(250,130,150)');
  }
}

const LABELS = ['Salvage', 'Salvation', 'Savior'];

export const salv: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(16, 30, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(22, 44, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(44, 76, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  disc(x, W * 0.12, H * 0.48, H * 0.07, 'rgb(240,240,220)');
  x.fillStyle = 'rgb(220,195,140)';
  x.fillRect(0, H * 0.78, W, H * 0.22);
  x.fillStyle = 'rgb(50,100,150)';
  x.beginPath();
  x.moveTo(W * 0.78, H * 0.78);
  for (let i = 0; i <= 8; i++) x.lineTo(W * 0.78 + Math.sin(i * 1.2 + tt * 2) * W * 0.015, H * (0.78 + i * 0.0275));
  x.lineTo(W, H);
  x.lineTo(W, H * 0.78);
  x.closePath();
  x.fill();
  const lift = smooth((tt - 1.0) / 0.5);
  const turn = smooth((tt - 1.5) / 0.6);
  const down = smooth((tt - 2.1) / 0.4);
  const go = smooth((tt - 2.6) / 1.4);
  const tx = lerp(W * 0.42, W * 0.82, go);
  const ty = H * 0.86 - lift * (1 - down) * H * 0.18;
  const flip = Math.cos(Math.PI * (1 - turn));
  // turtle (shell flips via vertical squash)
  x.save();
  x.translate(tx, ty);
  x.scale(1, flip);
  ell(x, 0, -H * 0.03, W * 0.06, H * 0.07, turn > 0.5 ? 'rgb(90,150,90)' : 'rgb(200,190,140)');
  if (turn > 0.5) for (let i = -1; i <= 1; i++) disc(x, i * W * 0.025, -H * 0.05, H * 0.022, 'rgb(70,120,70)');
  x.restore();
  const wave = turn < 0.5 ? Math.sin(tt * 14) * H * 0.02 : Math.sin(tt * 12) * H * 0.01 * (go > 0 && go < 1 ? 1 : 0);
  const up = turn < 0.5 ? -1 : 1;
  for (const s of [-1, 1]) line(x, [tx + s * W * 0.05, ty - H * 0.02 * up, tx + s * W * 0.085, ty - (H * 0.05 + wave) * up], 'rgb(120,170,110)', Math.max(2, H * 0.03));
  disc(x, tx + W * 0.07, ty - H * 0.01 * up, H * 0.03, 'rgb(120,170,110)');
  // hands
  const hand = lift * (1 - smooth((tt - 2.3) / 0.4));
  if (hand > 0) {
    for (const s of [-1, 1]) {
      const hx = tx + s * W * 0.08;
      line(x, [hx + s * W * 0.06, H * 0.3, hx, ty], 'rgb(240,200,160)', Math.max(4, H * 0.06));
      ell(x, hx, ty, W * 0.025, H * 0.05, 'rgb(240,200,160)');
    }
  }
  // foam sparkle dots along the waterline and flipper sand puffs
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.6 + rnd(i, 1)) % 1;
    disc(x, W * (0.74 + 0.24 * rnd(i, 2)), H * (0.78 + 0.2 * rnd(i, 3)), dot(S), 'rgba(245,250,255,' + ((0.4 + 0.6 * Math.sin(k * Math.PI))).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
