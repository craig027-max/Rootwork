import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

describe('full-set offer unslop contracts', () => {
  it('groups includes in one card and uses a full-width Continue plus chevron exit', () => {
    const offer = read('src/ui/ScholarOffer.tsx');
    const css = read('src/styles/app.css');
    expect(offer).toContain('ww-offer');
    expect(offer).toContain('ww-offer-includes');
    expect(offer).toContain('What you unlock');
    expect(offer).toContain('LinkRow');
    expect(offer).toContain('block');
    expect(offer).not.toMatch(/\$|Sign in|Choose|Go Premium/);
    expect(css).toMatch(/\.ww-offer\s*\{[^}]*max-width:\s*640px/);
    expect(css).toMatch(/\.ww-offer \.btn\s*\{[^}]*min-height:\s*48px/);
    expect(css).toMatch(/\.ww-link-row\s*\{[^}]*min-height:\s*44px/);
  });
});
