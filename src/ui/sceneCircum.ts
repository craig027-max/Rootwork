/* Circum (around) — a ~7s story scene: in the dark one bright dot loops round and round
   something you cannot see yet, dropping a ring of separate glowing beads; the globe fades
   in inside the ring and a little boat sails all the way round it, then three pictograms
   (circumference, circumnavigate, circumstance) snap together. No words unless reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // circumference: a ring with a measuring dot on its rim
    x.strokeStyle = 'rgb(120,220,140)';
    x.lineWidth = R * 0.12;
    x.beginPath();
    x.arc(0, 0, R * 0.5, 0, TAU);
    x.stroke();
    disc(x, R * 0.5, 0, R * 0.12, 'rgb(255,214,90)');
  } else if (kind === 1) {
    // circumnavigate: a globe with a boat on an arrow around it
    disc(x, 0, 0, R * 0.38, 'rgb(70,140,230)');
    x.strokeStyle = 'rgb(255,214,90)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.arc(0, 0, R * 0.58, -2.6, 1.8);
    x.stroke();
    x.fillStyle = 'rgb(255,255,255)';
    x.beginPath();
    x.moveTo(Math.cos(1.8) * R * 0.58 - R * 0.12, Math.sin(1.8) * R * 0.58);
    x.lineTo(Math.cos(1.8) * R * 0.58 + R * 0.12, Math.sin(1.8) * R * 0.58);
    x.lineTo(Math.cos(1.8) * R * 0.58, Math.sin(1.8) * R * 0.58 + R * 0.1);
    x.fill();
  } else {
    // circumstance: a figure with a ring of small things around it
    disc(x, 0, -R * 0.12, R * 0.14, 'rgb(255,200,160)');
    x.fillStyle = 'rgb(255,200,160)';
    x.fillRect(-R * 0.1, R * 0.03, R * 0.2, R * 0.3);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      disc(x, Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55, R * 0.09, k % 2 ? 'rgb(120,220,140)' : 'rgb(255,214,90)');
    }
  }
}

const LABELS = ['Circumference', 'Circumnavigate', 'Circumstance'];
const BEADS = 24;

export const circum: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '120,220,140';
  x.fillStyle = 'rgb(8,14,20)';
  x.fillRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.63;
  const R = H * 0.27;
  const rx = Math.min(W * 0.3, R * 1.5);

  /* the globe fades in inside the ring */
  const gk = smooth((tt - 1.9) / 0.7);
  if (gk > 0.01) {
    x.globalAlpha = gk;
    disc(x, cx, cy, R * 0.82, 'rgb(50,110,200)');
    x.fillStyle = 'rgb(80,180,110)';
    x.beginPath();
    x.ellipse(cx - R * 0.25, cy - R * 0.2, R * 0.3, R * 0.2, 0.5, 0, TAU);
    x.fill();
    x.beginPath();
    x.ellipse(cx + R * 0.3, cy + R * 0.25, R * 0.22, R * 0.15, -0.4, 0, TAU);
    x.fill();
    x.globalAlpha = 1;
  }
  /* the bright dot laps round, dropping beads */
  const lap = Math.max(0, (tt - 0.3) / 1.6);
  const laid = Math.min(BEADS, Math.floor(lap * BEADS));
  for (let i = 0; i < laid; i++) {
    const a = (i / BEADS) * TAU - Math.PI / 2;
    disc(x, cx + Math.cos(a) * rx, cy + Math.sin(a) * R, Math.min(3, Math.max(2.4, 2 * S)), 'rgba(' + col + ',0.9)');
  }
  if (tt < 2.0) {
    const a = lap * TAU - Math.PI / 2;
    glow(x, cx + Math.cos(a) * rx, cy + Math.sin(a) * R, 10 * S, col, 0.8);
  }
  /* the boat sails all the way round */
  const bt = (tt - 2.4) / 2.0;
  if (bt > 0 && bt < 1.4) {
    const a = Math.min(1, bt) * TAU - Math.PI / 2;
    const bx = cx + Math.cos(a) * rx;
    const by = cy + Math.sin(a) * R;
    const s = Math.max(8, 10 * S);
    x.fillStyle = 'rgb(255,255,255)';
    x.beginPath();
    x.moveTo(bx - s, by);
    x.lineTo(bx + s, by);
    x.lineTo(bx + s * 0.6, by + s * 0.5);
    x.lineTo(bx - s * 0.6, by + s * 0.5);
    x.fill();
    x.fillStyle = 'rgb(255,214,90)';
    x.beginPath();
    x.moveTo(bx, by - s * 1.1);
    x.lineTo(bx + s * 0.7, by - s * 0.1);
    x.lineTo(bx, by - s * 0.1);
    x.fill();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
