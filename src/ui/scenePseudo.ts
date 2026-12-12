/* Pseudo (false / fake) — a ~7s story scene: a leafy branch reaches across a green dusk with one thin brown twig sticking out; a round bird flutters in, lands, looks left and right and pecks around, the twig keeping perfectly still; the bird flies off, and the twig unfolds six thin legs and two feelers and calmly walks away along the branch while separate leaf specks drift; then three pictograms (Pseudoscience, Pseudonym, Pseudopod) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(160,220,200)';
    x.beginPath();
    x.arc(0, R * 0.12, R * 0.18, 0, TAU);
    x.fill();
    x.fillRect(-R * 0.06, -R * 0.26, R * 0.12, R * 0.24);
    line(x, [-R * 0.3, -R * 0.3, R * 0.3, R * 0.3], 'rgb(240,100,90)', Math.max(2, R * 0.07));
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      x.strokeStyle = 'rgb(230,230,240)';
      x.lineWidth = Math.max(2, R * 0.05);
      x.beginPath();
      x.arc(s * R * 0.13, -R * 0.08, R * 0.1, 0, TAU);
      x.stroke();
    }
    ell(x, 0, R * 0.08, R * 0.06, R * 0.1, 'rgb(240,170,150)');
    line(x, [-R * 0.18, R * 0.22, R * 0.18, R * 0.22], 'rgb(60,40,30)', Math.max(2, R * 0.07));
  } else {
    x.fillStyle = 'rgb(170,220,140)';
    x.beginPath();
    x.ellipse(-R * 0.06, 0, R * 0.2, R * 0.16, 0, 0, TAU);
    x.fill();
    line(x, [R * 0.08, 0, R * 0.32, -R * 0.12], 'rgb(170,220,140)', Math.max(3, R * 0.1));
    disc(x, -R * 0.08, 0, R * 0.05, 'rgb(90,140,70)');
  }
}

const LABELS = ['Pseudoscience', 'Pseudonym', 'Pseudopod'];

export const pseudo: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(30, 46, smooth((tt - 2.8) / 1.2))) + ',' + Math.round(lerp(44, 64, smooth((tt - 2.8) / 1.2))) + ',' + Math.round(lerp(40, 54, smooth((tt - 2.8) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  const by = H * 0.68;
  line(x, [0, by + H * 0.05, W * 0.5, by, W, by - H * 0.03], 'rgb(110,80,55)', Math.max(4, H * 0.045));
  for (let i = 0; i < 7; i++) ell(x, W * (0.06 + i * 0.14), by + H * (i % 2 === 0 ? -0.05 : 0.07), H * 0.07, H * 0.03, 'rgb(80,150,80)');
  // the twig: still, then walks away
  const walk = smooth((tt - 2.8) / 1.4);
  const tx = W * 0.55 + walk * W * 0.25;
  const ty = by - H * 0.01;
  const legs = smooth((tt - 2.6) / 0.3);
  line(x, [tx - H * 0.1, ty - H * 0.07, tx + H * 0.1, ty - H * 0.03 - (1 - legs) * H * 0.08], 'rgb(140,105,65)', Math.max(2.5, H * 0.025));
  if (legs > 0) {
    for (let i = 0; i < 3; i++) {
      const lx = tx - H * 0.06 + i * H * 0.06;
      const sw = walk > 0 && walk < 1 ? Math.sin(tt * 14 + i * 2) * H * 0.015 : 0;
      line(x, [lx, ty - H * 0.05, lx - H * 0.02 + sw, ty - H * 0.01 + legs * H * 0.0], 'rgb(140,105,65)', Math.max(1.2, H * 0.01));
      line(x, [lx, ty - H * 0.05, lx + H * 0.02 - sw, ty - H * 0.01], 'rgb(140,105,65)', Math.max(1.2, H * 0.01));
    }
    line(x, [tx + H * 0.1, ty - H * 0.03, tx + H * 0.16, ty - H * 0.09 * legs], 'rgb(140,105,65)', Math.max(1, H * 0.008));
  }
  // bird: flies in, looks, pecks, flies off
  const inK = smooth((tt - 0.3) / 0.6);
  const outK = smooth((tt - 2.0) / 0.6);
  const bx = lerp(-W * 0.1, W * 0.36, inK) - outK * W * 0.5;
  const byy = lerp(H * 0.3, by - H * 0.1, inK) - outK * H * 0.35;
  const look = tt > 0.9 && tt < 2.0 ? Math.sign(Math.sin(tt * 4)) : 1;
  const peck = tt > 1.4 && tt < 1.9 ? Math.abs(Math.sin(tt * 12)) * H * 0.02 : 0;
  x.save();
  x.translate(bx, byy);
  x.scale(1.4, 1.4);
  x.translate(-bx, -byy);
  ell(x, bx, byy, H * 0.07, H * 0.055, 'rgb(230,120,90)');
  disc(x, bx + look * H * 0.05, byy - H * 0.05 + peck, H * 0.04, 'rgb(230,120,90)');
  disc(x, bx + look * H * 0.065, byy - H * 0.06 + peck, Math.max(1, H * 0.01), 'rgb(20,20,20)');
  x.fillStyle = 'rgb(250,200,80)';
  x.beginPath();
  x.moveTo(bx + look * H * 0.085, byy - H * 0.06 + peck);
  x.lineTo(bx + look * H * 0.12, byy - H * 0.045 + peck);
  x.lineTo(bx + look * H * 0.085, byy - H * 0.035 + peck);
  x.closePath();
  x.fill();
  if (outK > 0 && outK < 1) line(x, [bx - H * 0.02, byy - H * 0.02, bx - H * 0.08, byy - H * 0.08 * Math.sin(tt * 20)], 'rgb(210,100,80)', Math.max(2, H * 0.02));
  x.restore();
  // leaf specks, separate dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.22 + rnd(i, 1)) % 1;
    disc(x, W * (0.05 + 0.9 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02, H * (0.4 + 0.5 * k), dot(S), 'rgba(170,220,130,' + (0.7 * (1 - k)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
