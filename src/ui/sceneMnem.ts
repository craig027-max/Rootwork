/* Mnem (memory) — a ~7s story scene: a red squirrel digs a little hole under a big oak and tucks an acorn inside, pats the dirt down and scampers off; snowflakes drift and a white blanket hides everything; the squirrel comes back, stops, taps its head as a small glow lights up, then digs at exactly the right spot and pulls out the acorn while separate snow dots fall; then three pictograms (Mnemonic, Amnesia, Amnesty) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    line(x, [0, R * 0.3, 0, -R * 0.24], 'rgb(250,205,170)', Math.max(4, R * 0.14));
    line(x, [-R * 0.1, -R * 0.04, R * 0.1, -R * 0.04], 'rgb(240,90,100)', Math.max(2, R * 0.06));
    line(x, [R * 0.1, -R * 0.04, R * 0.22, -R * 0.14, R * 0.24, R * 0.02, R * 0.1, -R * 0.04], 'rgb(240,90,100)', Math.max(1.5, R * 0.05));
  } else if (kind === 1) {
    for (let i = 0; i < 4; i++) disc(x, Math.cos((i / 4) * TAU) * R * 0.14, Math.sin((i / 4) * TAU) * R * 0.08, R * 0.12, 'rgba(210,215,235,0.9)');
    for (let i = 0; i < 3; i++) disc(x, -R * 0.1 + i * R * 0.1, 0, R * 0.03, 'rgba(120,120,150,' + (1 - i * 0.3).toFixed(2) + ')');
  } else {
    x.strokeStyle = 'rgb(250,210,90)';
    x.lineWidth = Math.max(2, R * 0.07);
    x.beginPath();
    x.arc(-R * 0.08, -R * 0.08, R * 0.12, Math.PI, 0);
    x.stroke();
    x.fillStyle = 'rgb(250,210,90)';
    x.fillRect(-R * 0.2, -R * 0.04, R * 0.4, R * 0.3);
  }
}

const LABELS = ['Mnemonic', 'Amnesia', 'Amnesty'];

export const mnem: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(60, 80, smooth((tt - 1.2) / 1.6))) + ',' + Math.round(lerp(70, 100, smooth((tt - 1.2) / 1.6))) + ',' + Math.round(lerp(90, 130, smooth((tt - 1.2) / 1.6))) + ')';
  x.fillRect(0, 0, W, H);

  const snow = smooth((tt - 1.2) / 1.2);
  const g = H * 0.86;
  // oak trunk and canopy
  line(x, [W * 0.3, g, W * 0.3, H * 0.45], 'rgb(110,80,55)', Math.max(8, H * 0.09));
  ell(x, W * 0.3, H * 0.42, H * 0.3, H * 0.12, 'rgb(' + Math.round(lerp(150, 220, snow)) + ',' + Math.round(lerp(110, 230, snow)) + ',' + Math.round(lerp(60, 240, snow)) + ')');
  x.fillStyle = 'rgb(' + Math.round(lerp(120, 240, snow)) + ',' + Math.round(lerp(90, 244, snow)) + ',' + Math.round(lerp(60, 250, snow)) + ')';
  x.fillRect(0, g, W, H - g);
  const spot = W * 0.52;
  // the squirrel: dig + bury (0-1.1), away (1.1-2.0), back (2.0-2.6), think (2.6-3.0), dig up (3.0-3.6)
  let sx = spot - H * 0.08;
  if (tt > 1.1 && tt < 2.6) sx = lerp(spot - H * 0.08, W * 1.1, smooth((tt - 1.1) / 0.5)) * (tt < 2.0 ? 1 : 0) + (tt >= 2.0 ? lerp(W * 1.1, spot + H * 0.1, smooth((tt - 2.0) / 0.6)) : 0);
  if (tt >= 2.6) sx = spot + H * 0.1;
  const face = tt >= 2.0 ? -1 : 1;
  const dig = (tt < 1.0 || (tt > 3.0 && tt < 3.6)) ? Math.abs(Math.sin(tt * 16)) * H * 0.02 : 0;
  const sy = g - H * 0.06 - dig;
  const c = 'rgb(200,100,50)';
  line(x, [sx - face * H * 0.04, sy, sx - face * H * 0.12, sy - H * 0.06, sx - face * H * 0.08, sy - H * 0.16], c, Math.max(5, H * 0.06));
  ell(x, sx, sy, H * 0.05, H * 0.055, c);
  disc(x, sx + face * H * 0.035, sy - H * 0.06, H * 0.032, c);
  disc(x, sx + face * H * 0.025, sy - H * 0.095, H * 0.012, c);
  disc(x, sx + face * H * 0.05, sy - H * 0.065, Math.max(1, H * 0.009), 'rgb(20,20,20)');
  // acorn: held, buried, found
  const showAcorn = tt < 0.6 || tt > 3.4;
  if (showAcorn) {
    const ax = tt < 0.6 ? spot : sx + face * H * 0.07;
    const ay = tt < 0.6 ? g - H * 0.03 : sy - H * 0.04;
    ell(x, ax, ay, H * 0.02, H * 0.025, 'rgb(170,110,60)');
    ell(x, ax, ay - H * 0.02, H * 0.022, H * 0.01, 'rgb(110,75,45)');
  }
  // think glow and tap
  const think = smooth((tt - 2.6) / 0.3) * (1 - smooth((tt - 3.2) / 0.3));
  if (think > 0) {
    disc(x, sx + face * H * 0.02, sy - H * 0.16, H * 0.04 * think, 'rgba(255,230,140,0.85)');
    line(x, [sx, sy - H * 0.02, sx + face * H * 0.03, sy - H * 0.09], c, Math.max(2, H * 0.02));
  }
  // little mound at the spot
  ell(x, spot, g, H * 0.04, H * 0.012, tt > 3.0 ? 'rgb(120,90,60)' : 'rgba(150,120,90,' + (1 - snow).toFixed(3) + ')');
  // snow dots
  for (let i = 0; i < 18; i++) {
    const k = (tt * 0.25 + rnd(i, 1)) % 1;
    disc(x, W * (0.03 + 0.94 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02, H * (0.3 + 0.6 * k), dot(S), 'rgba(250,250,255,' + (0.25 + 0.65 * snow).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
