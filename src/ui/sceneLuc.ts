/* Luc (light) — a ~7s story scene: a dark night sea with a dark lighthouse on the rocks; its lamp flickers on, a beam sweeps across the water making sparkles as separate dots, and a little sailboat out in the dark lights up and turns toward shore; then three pictograms (Luminous, Translucent, Illuminate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, -R * 0.1, R * 0.45, 'rgba(250,230,120,0.3)');
    disc(x, 0, -R * 0.1, R * 0.28, 'rgb(250,230,120)');
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(-R * 0.12, R * 0.18, R * 0.24, R * 0.22);
  } else if (kind === 1) {
    const cols = ['rgba(240,110,110,0.75)', 'rgba(120,200,250,0.75)', 'rgba(250,220,110,0.75)', 'rgba(130,220,140,0.75)'];
    for (let k = 0; k < 4; k++) {
      x.fillStyle = cols[k] ?? 'rgba(240,240,250,0.75)';
      x.fillRect(-R * 0.42 + (k % 2) * R * 0.44, -R * 0.42 + Math.floor(k / 2) * R * 0.44, R * 0.4, R * 0.4);
    }
  } else {
    x.fillStyle = 'rgb(200,200,215)';
    x.beginPath();
    x.moveTo(-R * 0.25, -R * 0.4);
    x.lineTo(R * 0.25, -R * 0.4);
    x.lineTo(R * 0.4, -R * 0.1);
    x.lineTo(-R * 0.4, -R * 0.1);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgba(250,230,120,0.6)';
    x.beginPath();
    x.moveTo(-R * 0.35, -R * 0.1);
    x.lineTo(R * 0.35, -R * 0.1);
    x.lineTo(R * 0.52, R * 0.48);
    x.lineTo(-R * 0.52, R * 0.48);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Luminous', 'Translucent', 'Illuminate'];

export const luc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,10,22)';
  x.fillRect(0, 0, W, H);

  const sea = H * 0.72;
  x.fillStyle = 'rgb(16,36,70)';
  x.fillRect(0, sea, W, H - sea);
  // rocks and the lighthouse on the far left, below the badge row
  x.fillStyle = 'rgb(60,60,70)';
  x.beginPath();
  x.ellipse(W * 0.08, sea + H * 0.06, W * 0.1, H * 0.12, 0, Math.PI, 0);
  x.fill();
  const on = smooth((tt - 0.6) / 0.15) * (still ? 1 : tt < 1.0 ? 0.5 + 0.5 * Math.sin(tt * 40) : 1);
  const lx = W * 0.08;
  const ly = H * 0.44;
  x.fillStyle = 'rgb(230,230,235)';
  x.beginPath();
  x.moveTo(lx - W * 0.03, sea);
  x.lineTo(lx + W * 0.03, sea);
  x.lineTo(lx + W * 0.018, ly + H * 0.04);
  x.lineTo(lx - W * 0.018, ly + H * 0.04);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(220,70,70)';
  x.fillRect(lx - W * 0.025, sea - H * 0.12, W * 0.05, H * 0.04);
  disc(x, lx, ly, H * 0.04, on > 0.05 ? 'rgb(250,235,140)' : 'rgb(70,70,80)');
  // the beam sweeps across the sea
  const sweep = smooth((tt - 1.0) / 2.2);
  const ang = lerp(0.02, 0.4, sweep);
  if (on > 0.05) {
    x.save();
    x.translate(lx, ly);
    x.rotate(ang);
    x.fillStyle = 'rgba(250,235,150,' + (0.2 * on).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(W, -H * 0.1);
    x.lineTo(W, H * 0.1);
    x.closePath();
    x.fill();
    x.restore();
  }
  // sparkles on the water: separate dots that flash where the beam passes
  for (let i = 0; i < 70; i++) {
    const sx = W * (0.15 + rnd(i, 1) * 0.85);
    const sy = sea + H * (0.03 + rnd(i, 2) * 0.22);
    const beamY = ly + Math.tan(ang) * (sx - lx);
    const near = Math.max(0, 1 - Math.abs(sy - beamY) / (H * 0.2));
    const a = near * on * (still ? 0.7 : 0.5 + 0.5 * Math.sin(tt * 6 + i));
    if (a < 0.08) continue;
    disc(x, sx, sy, dot(S), 'rgba(255,245,200,' + a.toFixed(3) + ')');
  }
  // the sailboat lights up and turns toward shore
  const lit = smooth((tt - 2.6) / 0.4);
  const bx = lerp(W * 0.78, W * 0.62, smooth((tt - 2.8) / 1.4));
  const by = sea + H * 0.02;
  x.fillStyle = 'rgba(150,100,60,' + (0.3 + 0.7 * lit).toFixed(3) + ')';
  x.fillRect(bx - W * 0.05, by, W * 0.1, H * 0.05);
  x.fillStyle = 'rgba(245,245,250,' + (0.2 + 0.8 * lit).toFixed(3) + ')';
  x.beginPath();
  x.moveTo(bx, by - H * 0.2);
  x.lineTo(bx, by - H * 0.01);
  x.lineTo(bx - W * 0.04, by - H * 0.01);
  x.closePath();
  x.fill();

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
