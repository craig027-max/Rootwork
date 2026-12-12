/* Cephal (head) — a ~7s story scene: on a sunny savanna a tall ostrich stands with its head tucked down into a sandy hole so only its fluffy body and long legs show; a curious meerkat pops up and taps its foot, the ostrich pulls its head up out of the sand with a pop, shakes it so sand flies as separate dots, blinks its big eyes and the two bob their heads at each other; then three pictograms (Cephalopod, Encephalitis, Hydrocephalus) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, -R * 0.08, R * 0.16, 'rgb(240,130,150)');
    for (let i = 0; i < 4; i++) line(x, [-R * 0.12 + i * R * 0.08, R * 0.04, -R * 0.16 + i * R * 0.1, R * 0.2, -R * 0.1 + i * R * 0.08, R * 0.3], 'rgb(240,130,150)', Math.max(2, R * 0.05));
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.26, 'rgba(250,150,110,0.35)');
    disc(x, 0, 0, R * 0.18, 'rgb(240,200,170)');
    disc(x, R * 0.06, -R * 0.04, R * 0.07, 'rgb(250,150,110)');
  } else {
    disc(x, 0, R * 0.04, R * 0.2, 'rgb(240,200,170)');
    x.fillStyle = 'rgb(120,190,250)';
    x.beginPath();
    x.moveTo(0, -R * 0.32);
    x.quadraticCurveTo(R * 0.1, -R * 0.14, 0, -R * 0.1);
    x.quadraticCurveTo(-R * 0.1, -R * 0.14, 0, -R * 0.32);
    x.fill();
  }
}

const LABELS = ['Cephalopod', 'Encephalitis', 'Hydrocephalus'];

export const cephal: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(190, 150, smooth((tt - 2) / 1.4))) + ',' + Math.round(lerp(150, 190, smooth((tt - 2) / 1.4))) + ',' + Math.round(lerp(100, 220, smooth((tt - 2) / 1.4))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(220,190,130)';
  x.fillRect(0, H * 0.82, W, H * 0.18);
  const g = H * 0.82;
  const pull = smooth((tt - 1.6) / 0.4);
  const ox = W * 0.42;
  // legs and body
  line(x, [ox - H * 0.03, g, ox - H * 0.03, g - H * 0.2], 'rgb(230,170,140)', Math.max(3, H * 0.025));
  line(x, [ox + H * 0.04, g, ox + H * 0.04, g - H * 0.2], 'rgb(230,170,140)', Math.max(3, H * 0.025));
  ell(x, ox, g - H * 0.27, H * 0.13, H * 0.09, 'rgb(60,50,50)');
  ell(x, ox - H * 0.12, g - H * 0.3, H * 0.05, H * 0.04, 'rgb(245,240,235)');
  // neck: down into the hole, then up
  const hx = ox + H * 0.2;
  const headY = lerp(g + H * 0.02, g - H * 0.45, pull);
  const shake = pull > 0.9 && tt < 2.8 ? Math.sin(tt * 30) * H * 0.02 : 0;
  const bobb = tt > 3.0 && tt < 4.2 ? Math.sin(tt * 8) * H * 0.02 : 0;
  line(x, [ox + H * 0.1, g - H * 0.3, hx + shake, headY + bobb], 'rgb(230,170,140)', Math.max(3, H * 0.03));
  ell(x, hx, g, H * 0.06, H * 0.015, 'rgb(170,140,90)');
  if (pull > 0.2) {
    disc(x, hx + shake, headY + bobb, H * 0.035, 'rgb(230,170,140)');
    disc(x, hx + shake + H * 0.012, headY + bobb - H * 0.008, Math.max(1.2, H * 0.012), tt > 2.6 && tt < 2.7 ? 'rgb(230,170,140)' : 'rgb(20,20,20)');
    x.fillStyle = 'rgb(240,180,90)';
    x.beginPath();
    x.moveTo(hx + shake + H * 0.03, headY + bobb - H * 0.005);
    x.lineTo(hx + shake + H * 0.07, headY + bobb + H * 0.005);
    x.lineTo(hx + shake + H * 0.03, headY + bobb + H * 0.015);
    x.closePath();
    x.fill();
  }
  // meerkat pops up, taps foot
  const pop = smooth((tt - 0.6) / 0.4);
  const mx = W * 0.72;
  const mh = H * 0.16 * pop;
  ell(x, mx, g - mh * 0.5, H * 0.03, mh * 0.55 + 0.5, 'rgb(200,160,110)');
  if (pop > 0.5) {
    disc(x, mx, g - mh - H * 0.02 + (tt > 3.0 && tt < 4.2 ? -bobb : 0), H * 0.03, 'rgb(200,160,110)');
    disc(x, mx - H * 0.012, g - mh - H * 0.025, Math.max(1, H * 0.008), 'rgb(20,20,20)');
    const tap = tt > 1.0 && tt < 1.6 ? Math.abs(Math.sin(tt * 18)) * H * 0.015 : 0;
    ell(x, mx - H * 0.02, g - tap, H * 0.015, H * 0.006, 'rgb(170,130,90)');
  }
  // sand dots fly on the shake
  for (let i = 0; i < 16; i++) {
    const k = Math.max(0, Math.min(1, (tt - 1.9) / 1.0 + rnd(i, 1) * 0.2));
    const vis = tt > 1.9 && tt < 3.2 ? 1 - k : 0;
    const a = rnd(i, 2) * TAU;
    disc(x, hx + Math.cos(a) * k * H * 0.3, g - H * 0.45 + Math.sin(a) * k * H * 0.2 + k * k * H * 0.2, dot(S), 'rgba(230,200,140,' + vis.toFixed(3) + ')');
  }
  for (let i = 0; i < 10; i++) disc(x, W * (0.05 + 0.9 * rnd(i, 4)), g + H * (0.03 + 0.12 * rnd(i, 5)), dot(S) * 0.8, 'rgba(200,170,110,0.6)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
