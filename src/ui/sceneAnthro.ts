/* Anthro (human) — a ~7s story scene: a dark cave wall lit by a flickering torch with separate ember dots; a hand reaches up and presses paint handprints onto the wall one after another, then a little stick-figure painting of a family appears beside them; then three pictograms (Anthropology, Philanthropy, Anthropoid) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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


function hand(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string): void {
  ell(x, cx, cy, r * 0.5, r * 0.6, c);
  for (let i = 0; i < 4; i++) line(x, [cx - r * 0.3 + i * r * 0.2, cy - r * 0.4, cx - r * 0.36 + i * r * 0.24, cy - r * 1.1], c, Math.max(1.5, r * 0.22));
  line(x, [cx + r * 0.4, cy, cx + r * 0.9, cy - r * 0.4], c, Math.max(1.5, r * 0.22));
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.08, -R * 0.12, R * 0.22, 'rgb(230,225,210)');
    x.fillStyle = 'rgb(230,225,210)';
    x.fillRect(-R * 0.2, R * 0.06, R * 0.24, R * 0.16);
    line(x, [R * 0.14, R * 0.14, R * 0.4, R * 0.4], 'rgb(200,150,90)', Math.max(1.6, R * 0.08));
    disc(x, R * 0.12, R * 0.12, R * 0.1, 'rgb(200,210,230)');
  } else if (kind === 1) {
    line(x, [-R * 0.4, R * 0.1, -R * 0.05, R * 0.1], 'rgb(230,190,150)', Math.max(2, R * 0.12));
    line(x, [R * 0.4, R * 0.1, R * 0.05, R * 0.1], 'rgb(180,130,100)', Math.max(2, R * 0.12));
    disc(x, 0, -R * 0.12, R * 0.12, 'rgb(250,120,150)');
  } else {
    disc(x, 0, -R * 0.22, R * 0.14, 'rgb(150,110,80)');
    ell(x, 0, R * 0.1, R * 0.2, R * 0.22, 'rgb(150,110,80)');
    line(x, [-R * 0.18, 0, -R * 0.38, R * 0.36], 'rgb(150,110,80)', Math.max(1.6, R * 0.08));
    line(x, [R * 0.18, 0, R * 0.38, R * 0.36], 'rgb(150,110,80)', Math.max(1.6, R * 0.08));
  }
}

const LABELS = ['Anthropology', 'Philanthropy', 'Anthropoid'];

export const anthro: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(40,30,26)';
  x.fillRect(0, 0, W, H);

  const fl = 0.85 + 0.15 * Math.sin(tt * 13) * Math.sin(tt * 7);
  disc(x, W * 0.1, H * 0.6, H * 0.4 * fl, 'rgba(250,160,80,0.12)');
  x.fillStyle = 'rgb(70,55,45)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  // torch
  x.fillStyle = 'rgb(110,80,50)';
  x.fillRect(W * 0.09, H * 0.6, W * 0.02, H * 0.3);
  disc(x, W * 0.1, H * 0.57, H * 0.05 * fl, 'rgb(250,170,60)');
  for (let i = 0; i < 14; i++) {
    const ph = ((still ? 0.4 : tt * 0.7) + rnd(i, 1)) % 1;
    disc(x, W * 0.1 + Math.sin(ph * 6 + i) * W * 0.02, H * 0.54 - ph * H * 0.16, dot(S), 'rgba(255,200,100,' + (0.9 * (1 - ph)).toFixed(3) + ')');
  }
  // handprints stamped one after another
  const prints: [number, number, string][] = [[0.3, 0.6, 'rgb(200,80,50)'], [0.42, 0.52, 'rgb(230,170,70)'], [0.54, 0.62, 'rgb(200,80,50)']];
  let reach = -1;
  for (let i = 0; i < prints.length; i++) {
    const p = prints[i];
    if (!p) continue;
    const t0 = 0.8 + i * 0.7;
    if (tt > t0 + 0.3) hand(x, W * p[0], H * p[1], H * 0.06, p[2]);
    if (tt > t0 && tt < t0 + 0.6) reach = i;
    const age = tt - t0 - 0.3;
    if (age > 0 && age < 0.6) {
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * TAU;
        disc(x, W * p[0] + Math.cos(a) * (H * 0.08 + age * H * 0.1), H * p[1] + Math.sin(a) * (H * 0.08 + age * H * 0.1), dot(S), 'rgba(250,200,120,' + (1 - age / 0.6).toFixed(3) + ')');
      }
    }
  }
  if (reach >= 0) {
    const p = prints[reach];
    if (p) {
      ell(x, W * p[0], H * p[1], H * 0.045, H * 0.055, 'rgb(220,180,140)');
      line(x, [W * p[0], H * p[1] + H * 0.05, W * p[0] - W * 0.04, H * 0.95], 'rgb(220,180,140)', Math.max(3, H * 0.04));
    }
  }
  // a stick family painted beside them
  const fam = smooth((tt - 3.0) / 0.5);
  if (fam > 0) {
    x.globalAlpha = fam;
    for (let i = 0; i < 3; i++) {
      const fx = W * (0.7 + i * 0.07);
      const h = H * (i === 2 ? 0.14 : 0.22);
      const c = 'rgb(220,190,140)';
      disc(x, fx, H * 0.82 - h, h * 0.18, c);
      line(x, [fx, H * 0.82 - h * 0.8, fx, H * 0.82 - h * 0.3, fx - h * 0.2, H * 0.82, fx, H * 0.82 - h * 0.3, fx + h * 0.2, H * 0.82], c, Math.max(1.5, H * 0.015));
      line(x, [fx - h * 0.25, H * 0.82 - h * 0.6, fx + h * 0.25, H * 0.82 - h * 0.6], c, Math.max(1.5, H * 0.015));
    }
    x.globalAlpha = 1;
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
