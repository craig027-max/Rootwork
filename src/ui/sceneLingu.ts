/* Lingu (tongue) — a ~7s story scene: a mouth in the dark opens and a tongue wiggles out;
   then little figures around the card start talking, and speech bubbles of different
   colours and dotted patterns fly between them, each trailing separate sparks, then three
   pictograms (linguist, bilingual, multilingual) snap together. No words unless reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

const COLS = ['255,120,150', '120,200,255', '255,214,90', '140,220,140', '200,160,255'];

function bubble(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string, pat: number): void {
  x.fillStyle = 'rgb(' + c + ')';
  x.beginPath();
  x.ellipse(px, py, s, s * 0.7, 0, 0, TAU);
  x.fill();
  x.beginPath();
  x.moveTo(px - s * 0.3, py + s * 0.5);
  x.lineTo(px - s * 0.6, py + s * 1.0);
  x.lineTo(px, py + s * 0.6);
  x.fill();
  // a pattern of marks, different per "language" (shapes, not letters)
  x.fillStyle = 'rgba(20,20,40,0.7)';
  for (let k = 0; k < 3; k++) {
    const mx = px - s * 0.45 + k * s * 0.45;
    if (pat % 3 === 0) disc(x, mx, py, s * 0.12, 'rgba(20,20,40,0.7)');
    else if (pat % 3 === 1) x.fillRect(mx - s * 0.15, py - s * 0.06, s * 0.3, s * 0.12);
    else {
      x.beginPath();
      x.moveTo(mx - s * 0.13, py + s * 0.1);
      x.lineTo(mx, py - s * 0.14);
      x.lineTo(mx + s * 0.13, py + s * 0.1);
      x.fill();
    }
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.2, R * 0.15, R * 0.3, 'rgb(250,200,170)');
    bubble(x, R * 0.3, -R * 0.3, R * 0.25, '255,255,255', 0);
  } else if (kind === 1) {
    bubble(x, -R * 0.25, -R * 0.1, R * 0.28, COLS[0] ?? '255,255,255', 0);
    bubble(x, R * 0.28, R * 0.1, R * 0.28, COLS[1] ?? '255,255,255', 1);
  } else {
    for (let k = 0; k < 4; k++) bubble(x, -R * 0.3 + (k % 2) * R * 0.6, -R * 0.25 + Math.floor(k / 2) * R * 0.45, R * 0.2, COLS[k] ?? '255,255,255', k);
  }
}

const LABELS = ['Linguist', 'Bilingual', 'Multilingual'];
const PEOPLE: [number, number][] = [[0.12, 0.85], [0.38, 0.9], [0.62, 0.9], [0.88, 0.85]];

export const lingu: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  const col = '244,114,182';
  x.fillStyle = 'rgb(16,10,18)';
  x.fillRect(0, 0, W, H);
  // the mouth and tongue
  const m = smooth((tt - 0.2) / 0.4) * (1 - smooth((tt - 1.8) / 0.4));
  if (m > 0.01) {
    const mx = W * 0.5;
    const my = H * 0.55;
    const mw = H * 0.42;
    glow(x, mx, my, mw * 1.4, col, 0.25 * m);
    x.fillStyle = 'rgba(220,70,90,' + m.toFixed(3) + ')';
    x.beginPath();
    x.ellipse(mx, my, mw * 1.12, mw * 0.62 * m + 3, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgba(60,10,25,' + m.toFixed(3) + ')';
    x.beginPath();
    x.ellipse(mx, my, mw, mw * 0.5 * m, 0, 0, TAU);
    x.fill();
    const tl = easeOut((tt - 0.6) / 0.4) * m;
    x.fillStyle = 'rgba(' + col + ',' + m.toFixed(3) + ')';
    x.beginPath();
    x.ellipse(mx + Math.sin(tt * 10) * mw * 0.1, my + mw * 0.2 * tl, mw * 0.38, mw * 0.35 * Math.max(0.2, tl), 0, 0, TAU);
    x.fill();
  }
  // people, then bubbles hopping between them
  const pk = smooth((tt - 1.8) / 0.4);
  if (pk > 0.01) {
    PEOPLE.forEach(([fx, fy], k) => {
      disc(x, W * fx, H * fy - H * 0.18, H * 0.08, 'rgba(' + (COLS[k] ?? '255,255,255') + ',' + pk.toFixed(3) + ')');
      x.fillStyle = 'rgba(' + (COLS[k] ?? '255,255,255') + ',' + pk.toFixed(3) + ')';
      x.fillRect(W * fx - H * 0.06, H * fy - H * 0.1, H * 0.12, H * 0.12);
    });
    for (let i = 0; i < 6; i++) {
      const st = 2.1 + i * 0.35;
      const u = (tt - st) / 0.7;
      if (u < 0 || u > 1) continue;
      const a = PEOPLE[i % 4] ?? [0.5, 0.9];
      const b = PEOPLE[(i + 2) % 4] ?? [0.5, 0.9];
      const px = lerp(W * a[0], W * b[0], u);
      const py = lerp(H * 0.55, H * 0.55, u) - Math.sin(u * Math.PI) * H * 0.25;
      bubble(x, px, py, H * 0.13, COLS[i % 5] ?? '255,255,255', i);
      for (let j = 1; j <= 3; j++) {
        const v = Math.max(0, u - j * 0.08);
        disc(x, lerp(W * a[0], W * b[0], v), H * 0.55 - Math.sin(v * Math.PI) * H * 0.25, 1.6 * S, 'rgba(' + (COLS[i % 5] ?? '255,255,255') + ',' + (1 - j * 0.25).toFixed(3) + ')');
      }
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
