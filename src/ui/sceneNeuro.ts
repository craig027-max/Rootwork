/* Neuro (nerve) — a ~7s story scene: a dark web of branching lines with knobby nodes lies quiet; one node sparks, and bright pulses zip node to node along the branches as separate glowing dots until the signal reaches a hand at the end, which waves hello; then three pictograms (Neuron, Neurology, Neurotic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, storyScale } from './sceneStory';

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.2, 0, R * 0.14, 'rgb(240,140,200)');
    for (let i = 0; i < 4; i++) {
      const a = Math.PI * (0.6 + i * 0.27);
      line(x, [-R * 0.2, 0, -R * 0.2 + Math.cos(a) * R * 0.24, Math.sin(a) * R * 0.24], 'rgb(240,140,200)', Math.max(1.2, R * 0.05));
    }
    line(x, [-R * 0.06, 0, R * 0.4, 0], 'rgb(240,140,200)', Math.max(1.6, R * 0.07));
    disc(x, R * 0.4, 0, R * 0.06, 'rgb(250,220,120)');
  } else if (kind === 1) {
    ell(x, 0, -R * 0.02, R * 0.36, R * 0.28, 'rgb(240,170,190)');
    line(x, [0, -R * 0.28, 0, R * 0.26], 'rgb(200,120,150)', Math.max(1.2, R * 0.05));
    line(x, [0, R * 0.26, 0, R * 0.42], 'rgb(240,170,190)', Math.max(2, R * 0.1));
  } else {
    disc(x, 0, 0, R * 0.3, 'rgb(250,210,90)');
    line(x, [-R * 0.14, -R * 0.12, -R * 0.06, -R * 0.08], 'rgb(40,30,20)', Math.max(1.2, R * 0.05));
    line(x, [R * 0.14, -R * 0.12, R * 0.06, -R * 0.08], 'rgb(40,30,20)', Math.max(1.2, R * 0.05));
    const pts: number[] = [];
    for (let i = 0; i <= 6; i++) pts.push(-R * 0.14 + i * R * 0.047, R * 0.12 + (i % 2 ? -1 : 1) * R * 0.03);
    line(x, pts, 'rgb(40,30,20)', Math.max(1.2, R * 0.05));
  }
}

const LABELS = ['Neuron', 'Neurology', 'Neurotic'];
const NODES: [number, number][] = [[0.1, 0.62], [0.24, 0.48], [0.26, 0.76], [0.42, 0.58], [0.56, 0.44], [0.58, 0.74], [0.72, 0.6]];
const PATH = [0, 1, 3, 4, 6];
const EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];

export const neuro: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,16,32)';
  x.fillRect(0, 0, W, H);

  for (const [a, b] of EDGES) {
    const p = NODES[a];
    const q = NODES[b];
    if (!p || !q) continue;
    line(x, [W * p[0], H * p[1], W * q[0], H * q[1]], 'rgba(150,120,220,0.45)', Math.max(1.5, H * 0.015));
  }
  const prog = Math.max(0, (tt - 0.8) / 2.4);
  for (let i = 0; i < NODES.length; i++) {
    const n = NODES[i];
    if (!n) continue;
    const idx = PATH.indexOf(i);
    const lit = idx >= 0 && prog * (PATH.length - 1) >= idx;
    disc(x, W * n[0], H * n[1], H * (lit ? 0.04 : 0.03), lit ? 'rgb(250,220,120)' : 'rgb(110,90,170)');
  }
  // pulses: separate dots running along the path
  if (prog > 0 && prog < 1.05) {
    for (let j = 0; j < 16; j++) {
      const q = Math.min(1, prog) - j * 0.03;
      if (q <= 0) break;
      const seg = q * (PATH.length - 1);
      const si = Math.min(PATH.length - 2, Math.floor(seg));
      const a = NODES[PATH[si] ?? 0];
      const b = NODES[PATH[si + 1] ?? 0];
      if (!a || !b) continue;
      const f = seg - si;
      disc(x, W * lerp(a[0], b[0], f), H * lerp(a[1], b[1], f), dot(S), 'rgba(255,240,170,' + (1 - j / 16).toFixed(3) + ')');
    }
  }
  // the hand at the end waves when the signal arrives
  const hx = W * 0.85;
  const hy = H * 0.62;
  line(x, [W * 0.72, H * 0.6, hx - W * 0.03, hy + H * 0.04], 'rgba(150,120,220,0.45)', Math.max(1.5, H * 0.015));
  const wave = tt > 3.2 ? Math.sin((tt - 3.2) * 10) * 0.35 : 0;
  x.save();
  x.translate(hx, hy + H * 0.08);
  x.rotate(wave);
  ell(x, 0, -H * 0.06, W * 0.025, H * 0.06, 'rgb(240,200,160)');
  for (let i = 0; i < 4; i++) line(x, [-W * 0.016 + i * W * 0.011, -H * 0.1, -W * 0.02 + i * W * 0.013, -H * 0.17], 'rgb(240,200,160)', Math.max(1.5, H * 0.018));
  line(x, [W * 0.02, -H * 0.06, W * 0.04, -H * 0.1], 'rgb(240,200,160)', Math.max(1.5, H * 0.018));
  x.restore();

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
