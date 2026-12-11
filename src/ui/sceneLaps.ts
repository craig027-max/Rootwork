/* Laps (slip) — a ~7s story scene: a shiny patch gleams on a dark snowy bank, a penguin waddles
   up to it, steps on the ice, whoops off its feet and zooms along on its belly while separate flecks
   of snow spray up; then three pictograms (Lapse, Collapse, Elapse) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // hourglass
    x.fillStyle = 'rgb(200,160,110)';
    x.fillRect(-R * 0.45, -R * 0.6, R * 0.9, R * 0.12);
    x.fillRect(-R * 0.45, R * 0.48, R * 0.9, R * 0.12);
    x.fillStyle = 'rgb(200,230,250)';
    x.beginPath();
    x.moveTo(-R * 0.35, -R * 0.48);
    x.lineTo(R * 0.35, -R * 0.48);
    x.lineTo(0, 0);
    x.lineTo(R * 0.35, R * 0.48);
    x.lineTo(-R * 0.35, R * 0.48);
    x.lineTo(0, 0);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(250,200,90)';
    x.beginPath();
    x.moveTo(-R * 0.25, R * 0.48);
    x.lineTo(0, R * 0.2);
    x.lineTo(R * 0.25, R * 0.48);
    x.fill();
  } else if (kind === 1) {
    // a toppling block tower
    const cols = ['rgb(240,100,90)', 'rgb(250,200,80)', 'rgb(110,190,250)'];
    for (let k = 0; k < 3; k++) {
      x.save();
      x.translate(-R * 0.1 + k * R * 0.18, R * 0.35 - k * R * 0.3);
      x.rotate(k * 0.35);
      x.fillStyle = cols[k]!;
      x.fillRect(-R * 0.22, -R * 0.15, R * 0.44, R * 0.3);
      x.restore();
    }
  } else {
    disc(x, 0, 0, R * 0.55, 'rgb(240,240,250)');
    x.fillStyle = 'rgba(120,200,140,0.9)';
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, R * 0.48, -Math.PI / 2, Math.PI * 0.4);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(40,40,60)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, -R * 0.42);
    x.moveTo(0, 0);
    x.lineTo(R * 0.25, R * 0.12);
    x.stroke();
  }
}

function penguin(x: CanvasRenderingContext2D, px: number, py: number, s: number, lie: number, ph: number): void {
  x.save();
  x.translate(px, py);
  x.rotate(-lie * Math.PI * 0.5 * -1);
  x.rotate(lie > 0 ? 0 : Math.sin(ph) * 0.12);
  x.fillStyle = 'rgb(30,35,50)';
  x.beginPath();
  x.ellipse(0, -s * 0.5, s * 0.3, s * 0.5, 0, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = 'rgb(245,245,250)';
  x.beginPath();
  x.ellipse(s * 0.06, -s * 0.42, s * 0.2, s * 0.36, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, s * 0.1, -s * 0.78, s * 0.05, 'rgb(20,20,20)');
  x.fillStyle = 'rgb(250,170,60)';
  x.beginPath();
  x.moveTo(s * 0.24, -s * 0.74);
  x.lineTo(s * 0.42, -s * 0.68);
  x.lineTo(s * 0.24, -s * 0.64);
  x.fill();
  x.fillRect(-s * 0.18, -s * 0.04, s * 0.14, s * 0.06);
  x.fillRect(s * 0.04, -s * 0.04, s * 0.14, s * 0.06);
  x.restore();
}

const LABELS = ['Lapse', 'Collapse', 'Elapse'];

export const laps: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,12,26)';
  x.fillRect(0, 0, W, H);

  const snow = H * 0.82;
  x.fillStyle = 'rgb(220,230,245)';
  x.fillRect(0, snow, W, H - snow);
  // the shiny ice patch
  const iceL = W * 0.38;
  const iceR = W * 0.95;
  x.fillStyle = 'rgb(150,210,245)';
  x.fillRect(iceL, snow, iceR - iceL, H * 0.05);
  star(x, W * 0.5, snow + H * 0.02, 6 * S, twinkle(tt * 2.5, 6));
  star(x, W * 0.78, snow + H * 0.02, 5 * S, twinkle(tt * 2.5 + 1.7, 6));
  // waddle up, then whoosh along on the belly
  const s = H * 0.38;
  const walk = smooth((tt - 0.6) / 1.4);
  const slide = smooth((tt - 2.1) / 1.4);
  const lie = smooth((tt - 2.0) / 0.25);
  const px = lerp(lerp(W * 0.05, iceL + W * 0.02, walk), W * 0.84, slide);
  const py = snow - lie * s * 0.18 - (tt > 2.0 && tt < 2.3 ? Math.sin(((tt - 2.0) / 0.3) * Math.PI) * H * 0.12 : 0);
  if (tt > 0.4) penguin(x, px, py, s, lie, tt * 10);
  // snow flecks spray up: separate dots
  for (let i = 0; i < 30; i++) {
    const st = 2.1 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const ox = lerp(iceL + W * 0.02, W * 0.84, smooth((st - 2.1) / 1.4)) - s * 0.3;
    disc(x, ox - u * W * (0.02 + rnd(i, 2) * 0.07), snow - Math.sin(u * Math.PI) * H * (0.06 + rnd(i, 3) * 0.18), dot(S), 'rgba(250,252,255,' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
