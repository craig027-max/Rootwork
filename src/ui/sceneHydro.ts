/* Hydro (water) — a ~7s story scene: cracked dry ground with a drooping sprout under a grey cloud; the cloud darkens and rain falls as separate drops, a puddle spreads, and the sprout springs up green with a new leaf; then three pictograms (Hydrate, Hydrogen, Dehydrate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
    x.fillStyle = 'rgb(220,230,245)';
    x.fillRect(-R * 0.2, -R * 0.36, R * 0.4, R * 0.72);
    x.fillStyle = 'rgb(90,170,250)';
    x.fillRect(-R * 0.2, -R * 0.05, R * 0.4, R * 0.41);
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.14, 'rgb(250,120,120)');
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.2, R * 0.05);
    x.beginPath();
    x.ellipse(0, 0, R * 0.4, R * 0.18, 0.5, 0, TAU);
    x.stroke();
    disc(x, R * 0.3, R * 0.17, R * 0.06, 'rgb(120,200,250)');
  } else {
    x.fillStyle = 'rgb(220,230,245)';
    x.fillRect(-R * 0.2, -R * 0.36, R * 0.4, R * 0.72);
    x.fillStyle = 'rgb(90,170,250)';
    x.fillRect(-R * 0.2, R * 0.24, R * 0.4, R * 0.12);
    line(x, [R * 0.34, -R * 0.2, R * 0.34, R * 0.2, R * 0.26, R * 0.1], 'rgb(250,150,90)', Math.max(1.4, R * 0.06));
  }
}

const LABELS = ['Hydrate', 'Hydrogen', 'Dehydrate'];

export const hydro: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(32,30,36)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(170,130,90)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const wet = smooth((tt - 1.4) / 1.6);
  for (let i = 0; i < 7; i++) {
    const cx0 = W * (0.1 + i * 0.13);
    line(x, [cx0, H * 0.88, cx0 + W * 0.03, H * 0.93, cx0 + W * 0.01, H * 0.98], 'rgba(110,80,50,' + (1 - wet).toFixed(3) + ')', Math.max(1, H * 0.012));
  }
  ell(x, W * 0.5, H * 0.86, W * 0.3 * wet, H * 0.035 * wet, 'rgb(80,150,220)');
  // the cloud
  const dark = smooth((tt - 0.6) / 0.6);
  const cc = 'rgb(' + Math.round(lerp(170, 100, dark)) + ',' + Math.round(lerp(175, 110, dark)) + ',' + Math.round(lerp(190, 130, dark)) + ')';
  ell(x, W * 0.5, H * 0.44, W * 0.16, H * 0.07, cc);
  ell(x, W * 0.4, H * 0.47, W * 0.09, H * 0.06, cc);
  ell(x, W * 0.6, H * 0.47, W * 0.1, H * 0.06, cc);
  const rain = smooth((tt - 1.0) / 0.3) * (1 - smooth((tt - 3.8) / 0.5));
  if (rain > 0) {
    for (let i = 0; i < 34; i++) {
      const ph = ((still ? 0.5 : tt * 1.3) + rnd(i, 1)) % 1;
      disc(x, W * (0.36 + 0.28 * rnd(i, 2)), H * (0.52 + 0.32 * ph), dot(S), 'rgba(140,200,250,' + (0.9 * rain).toFixed(3) + ')');
    }
  }
  // the sprout perks up
  const perk = smooth((tt - 2.4) / 0.8);
  const sx = W * 0.5;
  const top = lerp(H * 0.76, H * 0.62, perk);
  const lean = lerp(W * 0.05, 0, perk);
  const g = 'rgb(' + Math.round(lerp(150, 80, perk)) + ',' + Math.round(lerp(150, 190, perk)) + ',' + Math.round(lerp(80, 80, perk)) + ')';
  line(x, [sx, H * 0.85, sx + lean * 0.5, (H * 0.85 + top) / 2, sx + lean, top], g, Math.max(2, H * 0.025));
  ell(x, sx + lean - W * 0.03, top, W * 0.03, H * 0.025, g);
  if (perk > 0.5) ell(x, sx + W * 0.03, top + H * 0.02, W * 0.03 * perk, H * 0.025 * perk, g);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
