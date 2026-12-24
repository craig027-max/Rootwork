/** Pixel metrics for one rendered scene frame (opaque-on-dark compositing). */

const BG = { r: 7, g: 6, b: 15 };

export type FrameMetrics = {
  coverage: number;
  meanLumaDelta: number;
  centerOffset: number;
  fingerprint: string;
  flags: string[];
};

function luma(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Composite scene rgba onto the app panel background. */
function compositePixel(r: number, g: number, b: number, a: number): [number, number, number] {
  const alpha = a / 255;
  return [
    Math.round(r * alpha + BG.r * (1 - alpha)),
    Math.round(g * alpha + BG.g * (1 - alpha)),
    Math.round(b * alpha + BG.b * (1 - alpha)),
  ];
}

export function metricsFromImageData(data: ImageData, w: number, h: number): FrameMetrics {
  const bgL = luma(BG.r, BG.g, BG.b);
  let sumX = 0;
  let sumY = 0;
  let weight = 0;
  let lumaSum = 0;
  let visible = 0;
  const grid = 16;
  const cells = new Uint16Array(grid * grid);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const [cr, cg, cb] = compositePixel(data.data[i]!, data.data[i + 1]!, data.data[i + 2]!, data.data[i + 3]!);
      const delta = Math.abs(luma(cr, cg, cb) - bgL);
      if (delta < 8) continue;
      visible++;
      const wt = Math.min(1, delta / 80);
      sumX += x * wt;
      sumY += y * wt;
      weight += wt;
      lumaSum += delta;
      const gx = Math.min(grid - 1, Math.floor((x / w) * grid));
      const gy = Math.min(grid - 1, Math.floor((y / h) * grid));
      cells[gy * grid + gx]! += Math.round(delta);
    }
  }

  const total = w * h;
  const coverage = visible / total;
  const meanLumaDelta = visible > 0 ? lumaSum / visible : 0;
  const cx = weight > 0 ? sumX / weight : w / 2;
  const cy = weight > 0 ? sumY / weight : h / 2;
  const dx = (cx - w / 2) / w;
  const dy = (cy - h / 2) / h;
  const centerOffset = Math.sqrt(dx * dx + dy * dy);

  let fingerprint = '';
  for (let i = 0; i < cells.length; i++) {
    fingerprint += cells[i]! > 200 ? '1' : '0';
  }

  const flags: string[] = [];
  if (coverage < 0.012) flags.push('blank');
  else if (coverage < 0.03) flags.push('sparse');
  if (meanLumaDelta < 12 && coverage > 0.02) flags.push('faint');
  if (centerOffset > 0.22) flags.push('off-center');

  return { coverage, meanLumaDelta, centerOffset, fingerprint, flags };
}

export function fingerprintDistance(a: string, b: string): number {
  let d = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) d++;
  return d;
}