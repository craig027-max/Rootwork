/* Graph (write) — a ~7s story scene: a glowing point wanders in the dark leaving a trail,
   then a sheet of paper and a big pencil appear and the pencil scribbles bold wavy lines
   (never letters), shedding separate graphite specks, then draws a big swirl, then three
   pictograms (autograph, paragraph, graphic) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { clamp01, easeBack, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const PERIOD = 7.2;
const STILL_T = 6.4;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  if (kind === 0) {
    // autograph: a signature swirl with an underline
    x.strokeStyle = 'rgb(255,170,220)';
    x.lineWidth = R * 0.12;
    x.beginPath();
    x.moveTo(-R * 0.65, R * 0.15);
    x.bezierCurveTo(-R * 0.4, -R * 0.7, -R * 0.15, R * 0.4, R * 0.05, -R * 0.2);
    x.bezierCurveTo(R * 0.2, -R * 0.6, R * 0.35, R * 0.3, R * 0.62, -R * 0.15);
    x.stroke();
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.45);
    x.lineTo(R * 0.6, R * 0.4);
    x.stroke();
  } else if (kind === 1) {
    // paragraph: a block of lines with an indent
    x.fillStyle = 'rgb(250,248,240)';
    rr(x, -R * 0.55, -R * 0.65, R * 1.1, R * 1.3, R * 0.08);
    x.fill();
    x.strokeStyle = 'rgb(120,120,150)';
    x.lineWidth = R * 0.09;
    for (let k = 0; k < 5; k++) {
      x.beginPath();
      x.moveTo(-R * 0.38 + (k === 0 ? R * 0.22 : 0), -R * 0.42 + k * R * 0.22);
      x.lineTo(R * (k === 4 ? 0.1 : 0.38), -R * 0.42 + k * R * 0.22);
      x.stroke();
    }
  } else {
    // graphic: a bar chart with bright bars
    const cols = ['rgb(255,120,160)', 'rgb(255,200,80)', 'rgb(100,200,250)'];
    const hs = [0.5, 0.95, 0.7];
    for (let k = 0; k < 3; k++) {
      x.fillStyle = cols[k] ?? 'white';
      const h = R * (hs[k] ?? 0.5);
      x.fillRect(-R * 0.55 + k * R * 0.4, R * 0.5 - h, R * 0.3, h);
    }
    x.strokeStyle = 'rgb(240,240,250)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.moveTo(-R * 0.65, -R * 0.55);
    x.lineTo(-R * 0.65, R * 0.55);
    x.lineTo(R * 0.65, R * 0.55);
    x.stroke();
  }
}

const LABELS = ['Autograph', 'Paragraph', 'Graphic'];

/* where the pencil tip is at time tt, on a paper of left L, top T, width PW, height PH */
function tipAt(tt: number, L: number, T: number, PW: number, PH: number): [number, number, number] {
  // three scribble rows, 1.3–3.4s, then a swirl 3.5–4.3
  if (tt < 3.4) {
    const u = clamp01((tt - 1.3) / 2.1) * 3;
    const row = Math.min(2, Math.floor(u));
    const k = u - row;
    const px = L + PW * (0.12 + 0.76 * k);
    const py = T + PH * (0.25 + row * 0.24) + Math.sin(k * 38) * PH * 0.06;
    return [px, py, row];
  }
  const k = clamp01((tt - 3.5) / 0.8);
  const a = k * TAU * 1.6;
  const rr2 = PH * 0.28 * (1 - k * 0.5);
  return [L + PW * 0.5 + Math.cos(a) * rr2 * 1.6, T + PH * 0.5 + Math.sin(a) * rr2, 3];
}

export const graph: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? STILL_T : t % PERIOD;
  const S = storyScale(H);
  const ink = pal[0] ?? '245,122,208';

  x.fillStyle = 'rgb(16,10,26)';
  x.fillRect(0, 0, W, H);

  /* paper slides up into place */
  const pIn = easeBack((tt - 0.9) / 0.5);
  const PW = Math.min(W * 0.42, H * 1.4);
  const PH = H * 0.78;
  const L = W * 0.72 - PW / 2;
  const T = lerp(H * 1.1, H * 0.12, pIn);
  if (pIn > 0.01) {
    x.fillStyle = 'rgba(0,0,0,0.35)';
    x.fillRect(L + 3 * S, T + 3 * S, PW, PH);
    x.fillStyle = 'rgb(250,246,234)';
    x.fillRect(L, T, PW, PH);
  }

  /* the drawn trail so far (bold strokes, sampled from the same tip path) */
  const drawEnd = Math.min(tt, 4.3);
  if (drawEnd > 1.3 && pIn > 0.99) {
    x.strokeStyle = 'rgb(60,56,80)';
    x.lineWidth = Math.max(1.6, 2.4 * S);
    x.lineCap = 'round';
    x.lineJoin = 'round';
    let prevRow = -1;
    x.beginPath();
    for (let s = 1.3; s <= drawEnd; s += 0.012) {
      if (s > 3.4 && s < 3.5) continue;
      const [px, py, row] = tipAt(s, L, T, PW, PH);
      if (row !== prevRow) x.moveTo(px, py);
      else x.lineTo(px, py);
      prevRow = row;
    }
    x.stroke();
  }
  // the swirl glows in the ink colour once finished
  if (tt > 4.3) glow(x, L + PW * 0.5, T + PH * 0.5, PH * 0.5, ink, 0.25 * clamp01((tt - 4.3) * 2));

  /* mystery: a glowing point wanders in the dark leaving a fading trail */
  const myst = 1 - smooth((tt - 0.8) / 0.4);
  if (myst > 0.01) {
    for (let k = 0; k < 10; k++) {
      const s = tt - k * 0.06;
      const px = W * 0.5 + Math.sin(s * 2.3) * W * 0.25;
      const py = H * 0.5 + Math.sin(s * 3.7) * H * 0.25;
      disc(x, px, py, (3 - k * 0.25) * S, 'rgba(' + ink + ',' + ((1 - k / 10) * myst).toFixed(3) + ')');
    }
    glow(x, W * 0.5 + Math.sin(tt * 2.3) * W * 0.25, H * 0.5 + Math.sin(tt * 3.7) * H * 0.25, 14 * S, ink, 0.6 * myst);
  }

  /* the pencil */
  const pen = smooth((tt - 1.0) / 0.3) * (1 - smooth((tt - 4.4) / 0.4));
  if (pen > 0.01) {
    const [tx, ty] = tipAt(Math.min(Math.max(tt, 1.3), 4.3), L, T, PW, PH);
    // separate graphite specks fall from the tip while writing
    if (tt > 1.3 && tt < 4.3) {
      for (let k = 0; k < 14; k++) {
        const age = (tt * 1.7 + k / 14) % 1;
        const born = tt - age / 1.7;
        const [bx, by] = tipAt(Math.max(1.3, born), L, T, PW, PH);
        disc(x, bx + (rnd(k, 1) - 0.5) * 10 * S * age, by + age * 16 * S, 1.1 * S, 'rgba(70,66,90,' + (1 - age).toFixed(3) + ')');
      }
    }
    x.save();
    x.globalAlpha = pen;
    x.translate(tx, ty);
    x.rotate(-0.7);
    const len = 56 * S;
    const w = 9 * S;
    x.fillStyle = 'rgb(250,210,90)';
    x.fillRect(w * 0.9, -w / 2, len, w);
    x.fillStyle = 'rgb(240,180,150)';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(w * 0.9, -w / 2);
    x.lineTo(w * 0.9, w / 2);
    x.closePath();
    x.fill();
    disc(x, w * 0.15, 0, w * 0.18, 'rgb(60,56,80)');
    x.fillStyle = 'rgb(250,140,170)';
    x.fillRect(w * 0.9 + len, -w / 2, w * 1.1, w);
    x.restore();
  }
  if (tt > 4.4) {
    star(x, L + PW * 0.82, T + PH * 0.2, 6 * S, twinkle((tt - 4.4) * 4, 8));
    star(x, L + PW * 0.2, T + PH * 0.78, 5 * S, twinkle((tt - 4.6) * 4, 8));
  }

  payoff(x, tt, {
    cx: W * 0.27,
    cy: H * 0.5,
    R: Math.min(0.075 * W, 0.17 * H),
    S,
    spread: W * 0.16,
    t0: 4.4,
    draw: pictogram,
    labels: LABELS,
    reveal: opts?.reveal === true,
  });

  loopVeil(x, W, H, tt, PERIOD, still);
};
