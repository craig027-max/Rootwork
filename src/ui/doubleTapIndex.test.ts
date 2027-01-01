import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const deck = readFileSync(join(process.cwd(), 'src/ui/Deck.tsx'), 'utf8');

describe('lesson index ignores the leftover Home double-tap', () => {
  it('arms a short guard when a root opens, and the nav index tap uses it', () => {
    expect(deck).toContain('indexOpenGuardUntil');
    expect(deck).toContain('indexOpenGuardUntil.current = Date.now() + 450');
    expect(deck).toContain('function openIndex()');
    expect(deck).toContain('if (Date.now() < indexOpenGuardUntil.current) return');
    expect(deck).toContain('onIndex={openIndex}');
  });
});
