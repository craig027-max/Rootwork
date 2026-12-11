/* Nimb (cloud) — a ~7s story scene: over a dark sea, separate droplets of mist rise one by
   one and gather in the sky; puff by puff they build a big cloud that swells and darkens, then
   it lets go a shower of separate drops, then three pictograms (nimbus, cumulonimbus,
   nimbostratus) snap together. No words unless opts.reveal. */

import { cloud, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // nimbus: a small cloud with a bright halo ring
    glow(x, 0, 0, R * 0.7, '255,240,180', 0.8);
    cloud(x, 0, R * 0.05, R * 0.6, 'rgb(240,244,255)');
  } else if (kind === 1) {
    // cumulonimbus: a tall anvil-topped tower
    x.fillStyle = 'rgb(200,210,230)';
    x.fillRect(-R * 0.25, -R * 0.3, R * 0.5, R * 0.75);
    x.beginPath();
    x.moveTo(-R * 0.6, -R * 0.3);
    x.lineTo(R * 0.6, -R * 0.3);
    x.lineTo(R * 0.35, -R * 0.55);
    x.lineTo(-R * 0.35, -R * 0.55);
    x.fill();
    cloud(x, 0, R * 0.4, R * 0.55, 'rgb(170,180,200)');
  } else {
    // nimbostratus: a flat grey sheet with rain
    x.fillStyle = 'rgb(150,160,180)';
    x.fillRect(-R * 0.65, -R * 0.35, R * 1.3, R * 0.3);
    for (let k = 0; k < 5; k++) disc(x, -R * 0.5 + k * R * 0.25, R * 0.15 + (k % 2) * R * 0.18, R * 0.06, 'rgb(130,180,255)');
  }
}

const LABELS = ['Nimbus', 'Cumulonimbus', 'Nimbostratus'];
const PUFFS: [number, number, number][] = [[0.5, 0.42, 0.22], [0.38, 0.46, 0.17], [0.62, 0.46, 0.18], [0.44, 0.34, 0.16], [0.57, 0.33, 0.15]];

export const nimb: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '45,212,191';
  x.fillStyle = 'rgb(10,16,26)';
  x.fillRect(0, 0, W, H);
  const sY = H * 0.84;
  x.fillStyle = 'rgba(' + col + ',0.35)';
  x.fillRect(0, sY, W, H - sY);
  // mist droplets rise from the sea to the gathering spot
  for (let i = 0; i < 16; i++) {
    const st = 0.2 + i * 0.13;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const sx = W * (0.15 + 0.7 * rnd(i, 1));
    const px = lerp(sx, W * (0.4 + 0.2 * rnd(i, 2)), u);
    const py = lerp(sY, H * 0.42, u);
    disc(x, px, py, Math.min(3, Math.max(2.2, 1.8 * S)), 'rgba(200,230,255,' + (0.4 + 0.6 * (1 - u)).toFixed(3) + ')');
  }
  // puff by puff the cloud builds, then swells and darkens
  const dark = smooth((tt - 2.8) / 0.6);
  PUFFS.forEach(([fx, fy, fs], k) => {
    const p = smooth((tt - (1.0 + k * 0.3)) / 0.4);
    if (p <= 0.01) return;
    const g = Math.round(lerp(235, 120, dark));
    cloud(x, W * fx, H * fy + H * 0.1, H * fs * p * (1 + 0.15 * dark), 'rgb(' + g + ',' + (g + 5) + ',' + Math.min(255, g + 20) + ')');
  });
  // the shower: separate drops
  if (tt > 3.3) {
    for (let i = 0; i < 18; i++) {
      const v = ((tt - 3.3) * 1.6 + rnd(i, 3)) % 1;
      disc(x, W * (0.35 + 0.3 * rnd(i, 4)), H * 0.62 + v * (sY - H * 0.62), Math.min(2.6, Math.max(1.8, 1.6 * S)), 'rgba(140,190,255,0.9)');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
