import { describe, expect, it } from 'vitest';
import { metricsFromImageData } from './metrics';

function fakeImageData(w: number, h: number, paint?: (data: Uint8ClampedArray) => void): ImageData {
  const data = new Uint8ClampedArray(w * h * 4);
  paint?.(data);
  return { width: w, height: h, data, colorSpace: 'srgb' } as ImageData;
}

describe('scene audit metrics', () => {
  it('flags an empty frame as blank', () => {
    const w = 100;
    const h = 80;
    const m = metricsFromImageData(fakeImageData(w, h), w, h);
    expect(m.flags).toContain('blank');
  });

  it('sees a filled disc as visible', () => {
    const w = 100;
    const h = 80;
    const m = metricsFromImageData(
      fakeImageData(w, h, (data) => {
        for (let y = 30; y < 50; y++) {
          for (let x = 35; x < 65; x++) {
            const i = (y * w + x) * 4;
            data[i] = 200;
            data[i + 1] = 80;
            data[i + 2] = 80;
            data[i + 3] = 255;
          }
        }
      }),
      w,
      h,
    );
    expect(m.coverage).toBeGreaterThan(0.05);
    expect(m.flags).not.toContain('blank');
  });
});