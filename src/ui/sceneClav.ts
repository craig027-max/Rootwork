/* Clav (key) — a ~7s story scene: a tall wooden door stands shut in the dark with a big keyhole; a golden key floats in, slides into the keyhole and turns, and the door swings open to spill warm light and separate glittering specks; then three pictograms (Clavicle, Enclave, Conclave) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function key(x: CanvasRenderingContext2D, px: number, py: number, s: number, turn: number): void {
  x.save();
  x.translate(px, py);
  x.scale(1, Math.max(0.15, Math.cos(turn * Math.PI / 2)));
  x.fillStyle = 'rgb(250,200,70)';
  x.beginPath();
  x.arc(-s * 0.55, 0, s * 0.25, 0, Math.PI * 2);
  x.fill();
  disc(x, -s * 0.55, 0, s * 0.1, 'rgb(20,16,14)');
  x.fillRect(-s * 0.32, -s * 0.06, s * 0.75, s * 0.12);
  x.fillRect(s * 0.2, s * 0.06, s * 0.08, s * 0.14);
  x.fillRect(s * 0.33, s * 0.06, s * 0.08, s * 0.1);
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(240,235,220)';
    x.lineWidth = Math.max(2.4, R * 0.16);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.1);
    x.quadraticCurveTo(0, R * 0.15, R * 0.5, -R * 0.1);
    x.stroke();
    x.lineCap = 'butt';
    disc(x, -R * 0.52, -R * 0.12, R * 0.12, 'rgb(240,235,220)');
    disc(x, R * 0.52, -R * 0.12, R * 0.12, 'rgb(240,235,220)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(150,200,250)';
    x.lineWidth = Math.max(1.8, R * 0.1);
    x.beginPath();
    x.arc(0, 0, R * 0.5, 0, Math.PI * 2);
    x.stroke();
    disc(x, 0, 0, R * 0.2, 'rgb(250,200,90)');
  } else {
    disc(x, 0, 0, R * 0.2, 'rgb(170,120,80)');
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      disc(x, Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45, R * 0.12, 'rgb(220,160,240)');
    }
  }
}

const LABELS = ['Clavicle', 'Enclave', 'Conclave'];

export const clav: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,10,14)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const dx = W * 0.62;
  const dw = W * 0.16;
  const dh = H * 0.56;
  const open = smooth((tt - 2.4) / 0.8);
  // warm light behind the door
  x.fillStyle = 'rgb(255,215,130)';
  x.fillRect(dx - dw / 2, floor - dh, dw, dh);
  if (open > 0.01) {
    x.fillStyle = 'rgba(255,215,130,' + (0.2 * open).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(dx - dw / 2, floor);
    x.lineTo(dx + dw / 2, floor);
    x.lineTo(dx + dw * 1.6, floor + H * 0.05);
    x.lineTo(dx - dw * 1.6, floor + H * 0.05);
    x.fill();
  }
  // the door itself swings in (narrows toward its hinge on the left)
  const ww = dw * (1 - open * 0.85);
  x.fillStyle = 'rgb(130,80,50)';
  x.fillRect(dx - dw / 2, floor - dh, ww, dh);
  x.strokeStyle = 'rgb(90,55,35)';
  x.lineWidth = Math.max(1.4, H * 0.015);
  x.beginPath();
  x.rect(dx - dw / 2 - W * 0.01, floor - dh - H * 0.02, dw + W * 0.02, dh + H * 0.02);
  x.stroke();
  // the keyhole
  const khx = dx - dw / 2 + ww * 0.8;
  const khy = floor - dh * 0.45;
  if (open < 0.3) {
    disc(x, khx, khy, H * 0.025, 'rgb(20,14,10)');
    x.fillStyle = 'rgb(20,14,10)';
    x.fillRect(khx - H * 0.012, khy, H * 0.024, H * 0.05);
  }
  // the key floats in from the left and turns
  const come = smooth((tt - 0.6) / 1.2);
  const turn = smooth((tt - 1.9) / 0.4);
  if (open < 0.5) {
    const kxp = lerp(W * 0.1, khx - H * 0.18, come);
    const kyp = lerp(floor - H * 0.2, khy, come) - Math.sin(come * Math.PI) * H * 0.08;
    key(x, kxp, kyp, H * 0.4, turn);
  }
  // glitter spills out the open door: separate dots
  for (let i = 0; i < 64; i++) {
    const st = 2.5 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 1.3;
    if (u < 0 || u > 1) continue;
    const sx = dx + (rnd(i, 2) - 0.5) * dw + (rnd(i, 4) - 0.5) * u * W * 0.4;
    const sy = floor - dh * (0.2 + rnd(i, 3) * 0.7) + u * H * 0.08;
    disc(x, sx, sy, dot(S), 'rgba(255,235,160,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
