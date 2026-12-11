/* Dis (apart) — a ~7s story scene: a tight bright knot of beads hums in the dark, then it
   bursts and the beads drift apart to the edges; a plug and socket that were joined pull
   apart with a crackle of separate sparks, then three pictograms (disappear, disagree,
   disconnect) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const BEADS = 24;

function plug(x: CanvasRenderingContext2D, px: number, py: number, s: number, dir: number, fill: string): void {
  x.fillStyle = fill;
  rr(x, dir > 0 ? px : px - s, py - s * 0.4, s, s * 0.8, s * 0.15);
  x.fill();
  x.fillRect(dir > 0 ? px + s : px - s - s * 0.5, py - s * 0.08, s * 0.5, s * 0.16);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // disappear: a solid dot fading into a dotted ring
    disc(x, -R * 0.3, 0, R * 0.25, 'rgb(255,150,110)');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      disc(x, R * 0.3 + Math.cos(a) * R * 0.25, Math.sin(a) * R * 0.25, R * 0.05, 'rgba(255,150,110,0.6)');
    }
  } else if (kind === 1) {
    // disagree: two heads turned away from each other
    for (const s of [-1, 1]) {
      disc(x, s * R * 0.32, 0, R * 0.26, s < 0 ? 'rgb(140,190,255)' : 'rgb(255,190,120)');
      x.fillStyle = 'rgb(40,40,60)';
      x.beginPath();
      x.moveTo(s * R * 0.58, -R * 0.06);
      x.lineTo(s * R * 0.75, 0);
      x.lineTo(s * R * 0.58, R * 0.06);
      x.fill();
    }
  } else {
    // disconnect: a plug pulled out of a socket
    plug(x, -R * 0.15, 0, R * 0.4, 1, 'rgb(210,215,230)');
    x.fillStyle = 'rgb(255,120,80)';
    rr(x, R * 0.3, -R * 0.35, R * 0.35, R * 0.7, R * 0.08);
    x.fill();
  }
}

const LABELS = ['Disappear', 'Disagree', 'Disconnect'];

export const dis: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,120,80';
  x.fillStyle = 'rgb(16,10,14)';
  x.fillRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.55;

  /* the knot hums, then bursts: beads drift apart on their own paths */
  const burst = easeOut((tt - 1.1) / 1.6);
  const fadeB = 1 - smooth((tt - 3.0) / 0.8) * 0.7;
  if (tt < 1.2) glow(x, cx, cy, H * 0.22 * (1 + 0.1 * Math.sin(tt * 20)), col, 0.6);
  for (let i = 0; i < BEADS; i++) {
    const a = (i / BEADS) * TAU + rnd(i, 1) * 0.4;
    const r0 = H * 0.05 * rnd(i, 2) + 2 * S;
    const r1 = Math.max(W, H) * (0.35 + 0.2 * rnd(i, 3));
    const d = lerp(r0, r1, burst);
    const hum = tt < 1.1 ? Math.sin(tt * 30 + i) * 1.2 : 0;
    disc(x, cx + Math.cos(a) * d * (W > H ? 1 : 0.8) + hum, cy + Math.sin(a) * d * 0.45, Math.min(3, Math.max(2.4, 2 * S)), 'rgba(' + col + ',' + fadeB.toFixed(3) + ')');
  }

  /* plug and socket: joined, then yanked apart with sparks */
  const pk = smooth((tt - 2.4) / 0.4);
  if (pk > 0.01) {
    const pull = easeOut((tt - 3.0) / 0.5);
    const s = H * 0.22;
    const gap = pull * W * 0.12;
    x.globalAlpha = pk;
    plug(x, cx - s * 1.4 - gap, cy, s, 1, 'rgb(210,215,230)');
    x.strokeStyle = 'rgb(210,215,230)';
    x.lineWidth = Math.max(2, 3 * S);
    x.beginPath();
    x.moveTo(cx - s * 1.4 - gap, cy);
    x.lineTo(0, cy + s * 0.2);
    x.stroke();
    x.fillStyle = 'rgb(' + col + ')';
    rr(x, cx + s * 0.1 + gap * 0.3, cy - s * 0.7, s * 0.7, s * 1.4, s * 0.15);
    x.fill();
    x.globalAlpha = 1;
    const u = tt - 3.0;
    if (u > 0 && u < 1.0) {
      for (let i = 0; i < 10; i++) {
        const a = rnd(i, 5) * TAU;
        const d = u * H * (0.25 + 0.3 * rnd(i, 6));
        disc(x, cx - gap * 0.5 + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 1.8 * S, 'rgba(255,230,140,' + (1 - u).toFixed(3) + ')');
      }
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.24, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
