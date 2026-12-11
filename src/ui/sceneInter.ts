/* Inter (between) — a ~7s story scene: two lit hills sit far apart in the dark; one glowing
   dot hops across the gap, then another comes back, faster and faster, until a stream of
   separate dots criss-crosses and a road lays itself down between them, then three
   pictograms (international, interact, interstate) snap together. No words unless reveal. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // international: a globe with two pins linked by an arc
    disc(x, 0, 0, R * 0.55, 'rgb(70,140,230)');
    x.strokeStyle = 'rgb(255,214,90)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.1);
    x.quadraticCurveTo(0, -R * 0.6, R * 0.3, -R * 0.05);
    x.stroke();
    disc(x, -R * 0.3, R * 0.1, R * 0.1, 'rgb(255,120,90)');
    disc(x, R * 0.3, -R * 0.05, R * 0.1, 'rgb(255,120,90)');
  } else if (kind === 1) {
    // interact: two heads with a ball between them
    disc(x, -R * 0.45, 0, R * 0.2, 'rgb(140,190,255)');
    disc(x, R * 0.45, 0, R * 0.2, 'rgb(255,190,120)');
    disc(x, 0, -R * 0.2, R * 0.12, 'rgb(255,240,150)');
  } else {
    // interstate: a road running into the distance
    x.fillStyle = 'rgb(90,95,110)';
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.55);
    x.lineTo(-R * 0.08, -R * 0.5);
    x.lineTo(R * 0.08, -R * 0.5);
    x.lineTo(R * 0.6, R * 0.55);
    x.fill();
    x.fillStyle = 'rgb(255,214,90)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.03, -R * 0.35 + k * R * 0.3, R * 0.06, R * 0.16);
  }
}

const LABELS = ['International', 'Interact', 'Interstate'];

export const inter: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '6,182,212';
  x.fillStyle = 'rgb(8,14,22)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  const lx = W * 0.14;
  const rx = W * 0.86;
  const hillR = Math.min(W * 0.14, H * 0.4);
  const lit = smooth(tt / 0.8);
  for (const [hx, c] of [[lx, '106,160,255'], [rx, '255,138,107']] as [number, string][]) {
    glow(x, hx, gY - hillR * 0.5, hillR * 1.4, c, 0.3 * lit);
    x.fillStyle = 'rgba(' + c + ',' + (0.4 + 0.6 * lit).toFixed(3) + ')';
    x.beginPath();
    x.arc(hx, gY, hillR, Math.PI, 0);
    x.fill();
  }
  // the road lays itself down between them
  const road = smooth((tt - 3.2) / 0.8);
  if (road > 0.01) {
    x.fillStyle = 'rgb(80,86,100)';
    rr(x, lx, gY - 7 * S, (rx - lx) * road, 7 * S, 2 * S);
    x.fill();
    x.fillStyle = 'rgb(255,214,90)';
    for (let k = 0; k < 10; k++) {
      const dx = lx + (rx - lx) * ((k + 0.5) / 10);
      if (dx < lx + (rx - lx) * road) x.fillRect(dx - 3 * S, gY - 4 * S, 6 * S, 1.6 * S);
    }
  }
  // dots hopping across the gap, back and forth, more and more often
  for (let i = 0; i < 18; i++) {
    const start = 0.8 + Math.sqrt(i) * 0.85;
    const u = (tt - start) / 0.7;
    if (u < 0 || u > 1) continue;
    const fwd = i % 2 === 0;
    const px = lerp(fwd ? lx : rx, fwd ? rx : lx, u);
    const arc = (i % 3 === 0 ? 0.55 : 0.4) * H;
    const py = gY - hillR - Math.sin(u * Math.PI) * arc * (1 - road * 0.5);
    disc(x, px, py, Math.min(3, Math.max(2.4, 2 * S)), fwd ? 'rgb(170,210,255)' : 'rgb(255,200,170)');
  }
  if (road > 0.99) glow(x, W * 0.5, gY - 4 * S, W * 0.3, col, 0.2);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.22, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.2, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
