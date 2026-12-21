/* Viru (poison / harmful germ) — a gentle ~7s story scene: a little lop-eared bunny sits up in bed in a cosy room, nose twitching; it tips its head back and sneezes a puffy cloud of separate little dots, sniffles with a red nose, then burrows under a patchwork blanket with a teddy while a bowl of soup steams on the stool; as the room warms the bunny sits up again with a pink nose and a happy smile and tiny hearts float up; kid-gentle, nothing scary; then three pictograms (Virus, Virulent, Virulence) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.2, 'rgb(150,210,110)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(x, [Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2, Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3], 'rgb(150,210,110)', Math.max(2, R * 0.05));
      disc(x, Math.cos(a) * R * 0.32, Math.sin(a) * R * 0.32, R * 0.04, 'rgb(150,210,110)');
    }
    disc(x, -R * 0.07, -R * 0.03, R * 0.035, 'rgb(40,50,30)');
    disc(x, R * 0.07, -R * 0.03, R * 0.035, 'rgb(40,50,30)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(230,235,245)';
    x.fillRect(-R * 0.06, -R * 0.3, R * 0.12, R * 0.4);
    disc(x, 0, R * 0.16, R * 0.12, 'rgb(240,90,90)');
    line(x, [0, R * 0.16, 0, -R * 0.12], 'rgb(240,90,90)', Math.max(2, R * 0.05));
  } else {
    for (let i = 0; i < 3; i++) disc(x, -R * 0.16 + i * R * 0.16, -R * 0.02 + (i % 2) * R * 0.05, R * 0.14, 'rgb(190,215,245)');
    for (let i = 0; i < 4; i++) disc(x, R * 0.1 + i * R * 0.06, R * 0.2 - i * R * 0.08, R * 0.025, 'rgb(190,215,245)');
  }
}

const LABELS = ['Virus', 'Virulent', 'Virulence'];

export const viru: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(66, 96, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(56, 76, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(90, 90, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  const g = H * 0.9;
  x.fillStyle = 'rgb(120,85,70)';
  x.fillRect(0, g, W, H - g);
  const cx = W * 0.45;
  // headboard and bed
  x.fillStyle = 'rgb(150,100,70)';
  x.fillRect(cx - H * 0.4, H * 0.42, H * 0.8, H * 0.48);
  x.fillStyle = 'rgb(250,245,235)';
  x.fillRect(cx - H * 0.36, H * 0.72, H * 0.72, H * 0.18);
  ell(x, cx - H * 0.14, H * 0.7, H * 0.13, H * 0.05, 'rgb(250,250,255)');
  const sneezeT = tt > 1.0 && tt < 1.7 ? (tt - 1.0) / 0.7 : 0;
  const lie = smooth((tt - 2.4) / 0.4) * (1 - smooth((tt - 4.0) / 0.5));
  const hy = lerp(H * 0.57, H * 0.66, lie) - sneezeT * H * 0.015;
  const hx = cx - H * 0.14 * lie;
  const bc = 'rgb(225,205,190)';
  if (lie < 0.5) ell(x, hx, hy + H * 0.14, H * 0.1, H * 0.1, bc);
  // lop ears
  ell(x, hx - H * 0.11, hy + H * 0.03, H * 0.035, H * 0.08, 'rgb(205,180,165)');
  ell(x, hx + H * 0.11, hy + H * 0.03, H * 0.035, H * 0.08, 'rgb(205,180,165)');
  disc(x, hx, hy, H * 0.1, bc);
  const sick = tt > 1.5 && tt < 3.9;
  const happy = tt > 4.0;
  for (const s of [-1, 1]) {
    if (sneezeT > 0 || sick) line(x, [hx + s * H * 0.07 - H * 0.02, hy - H * 0.02, hx + s * H * 0.07 + H * 0.02, hy - H * 0.01], 'rgb(60,40,40)', Math.max(1.5, H * 0.012));
    else disc(x, hx + s * H * 0.045, hy - H * 0.02, Math.max(1.2, H * 0.014), 'rgb(40,30,30)');
  }
  disc(x, hx, hy + H * 0.02, Math.max(1.5, H * 0.017), sick ? 'rgb(235,70,80)' : 'rgb(245,150,170)');
  if (sneezeT > 0) ell(x, hx, hy + H * 0.055, H * 0.025, H * 0.03, 'rgb(120,50,60)');
  if (happy) {
    x.strokeStyle = 'rgb(120,50,60)';
    x.lineWidth = Math.max(1.2, H * 0.01);
    x.beginPath();
    x.arc(hx, hy + H * 0.04, H * 0.03, 0.2, Math.PI - 0.2);
    x.stroke();
  }
  // patchwork blanket rises over the bunny
  const bt = lerp(H * 0.9, H * 0.68, lie);
  if (lie > 0.02) {
    x.fillStyle = 'rgb(120,170,230)';
    x.fillRect(cx - H * 0.36, bt, H * 0.72, H * 0.9 - bt);
    for (let i = 0; i < 3; i++) {
      x.fillStyle = i % 2 === 0 ? 'rgb(250,200,110)' : 'rgb(240,140,150)';
      x.fillRect(cx - H * 0.36 + i * H * 0.24, bt + H * 0.04, H * 0.12, H * 0.08);
    }
  }
  // teddy
  disc(x, cx + H * 0.28, H * 0.7, H * 0.05, 'rgb(180,120,70)');
  disc(x, cx + H * 0.28, H * 0.77, H * 0.06, 'rgb(180,120,70)');
  disc(x, cx + H * 0.245, H * 0.66, H * 0.02, 'rgb(180,120,70)');
  disc(x, cx + H * 0.315, H * 0.66, H * 0.02, 'rgb(180,120,70)');
  // stool and soup
  const sx = W * 0.82;
  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(sx - H * 0.08, H * 0.78, H * 0.16, H * 0.12);
  x.fillStyle = 'rgb(240,235,225)';
  x.beginPath();
  x.arc(sx, H * 0.78, H * 0.07, 0, Math.PI);
  x.closePath();
  x.fill();
  // sneeze cloud: puffs and separate dots
  if (tt > 1.5 && tt < 3.4) {
    const k = (tt - 1.5) / 1.9;
    for (let i = 0; i < 3; i++) ell(x, hx + H * (0.16 + 0.12 * i) * (0.5 + k), hy + H * 0.02 - i * H * 0.01, H * 0.06 * (1 - k), H * 0.045 * (1 - k), 'rgba(200,225,250,0.6)');
    for (let i = 0; i < 18; i++) {
      const q = Math.min(1, k * (0.7 + 0.5 * rnd(i, 1)));
      disc(x, hx + H * 0.1 + q * W * 0.3 * (0.4 + 0.6 * rnd(i, 2)), hy + (rnd(i, 3) - 0.5) * H * 0.2 * q - q * H * 0.05, dot(S), 'rgba(205,230,255,' + (1 - q * 0.6).toFixed(3) + ')');
    }
  }
  // steam from the soup
  if (tt > 2.2 && tt < 5.0) for (let i = 0; i < 8; i++) {
    const k = (tt * 0.6 + rnd(i, 4)) % 1;
    disc(x, sx + (rnd(i, 5) - 0.5) * H * 0.1 + Math.sin(k * 8 + i) * H * 0.02, H * 0.74 - k * H * 0.22, dot(S), 'rgba(250,250,255,' + (0.8 * (1 - k)).toFixed(3) + ')');
  }
  // tiny hearts float up at the end
  if (happy) for (let i = 0; i < 5; i++) {
    const k = ((tt - 4.0) * 0.5 + i / 5) % 1;
    disc(x, hx + (i - 2) * H * 0.07, hy - H * 0.14 - k * H * 0.08, Math.max(1.5, H * 0.015), 'rgba(250,120,150,' + (1 - k).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
