import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { firstRoot, rootId, rootsInTier, TIERS, type RootId } from '../../data/roots';
import { buildMenu } from './menu';
import {
  gardenBedIsKidSafe,
  gardenBedName,
  gardenBedSub,
  gardenModeTiles,
  gardenRingLabel,
  gardenTierBeds,
} from './gardenMap';

const home = readFileSync(join(process.cwd(), 'src/ui/Home.tsx'), 'utf8');
const app = readFileSync(join(process.cwd(), 'src/app/App.tsx'), 'utf8');
const grownupsDoor = readFileSync(join(process.cwd(), 'src/ui/ForGrownups.tsx'), 'utf8');
const tierMenu = readFileSync(join(process.cwd(), 'src/ui/home/TierMenu.tsx'), 'utf8');
const gardenSrc = readFileSync(join(process.cwd(), 'src/ui/home/gardenMap.ts'), 'utf8');
const css = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
const polish = readFileSync(join(process.cwd(), 'src/ui/visualPolish.test.ts'), 'utf8');

const starter = rootsInTier(1);
const starterDone = new Set<RootId>(starter.map((r) => rootId(r)));
const builder = rootsInTier(2);
const firstBuilder = builder[0];
if (!firstBuilder) throw new Error('fixture: expected Builder roots');
const startedBuilder = new Set<RootId>([...starterDone, rootId(firstBuilder)]);
const first = firstRoot();
if (!first) throw new Error('fixture: expected Bio');

describe('root garden map helpers', () => {
  it('names beds with tier names only — never Wondral year labels', () => {
    expect(TIERS.map((_, i) => gardenBedName((i + 1) as 1 | 2 | 3 | 4 | 5))).toEqual([
      'Starter',
      'Builder',
      'Scholar',
      'Master',
      'AI Level',
    ]);
    for (const name of ['Starter', 'Builder', 'Scholar', 'Master', 'AI Level']) {
      expect(name).not.toMatch(/Wondral\s*[123]|Year\s*[123]/i);
    }
    expect(gardenSrc).not.toMatch(/Wondral\s*[123]/i);
    expect(tierMenu).not.toMatch(/Wondral\s*[123]/i);
  });

  it('builds five beds on the returning dashboard from items + tucked', () => {
    const { items, tucked } = buildMenu(startedBuilder, false, {
      currentTier: 2,
      nextPlay: false,
    });
    const beds = gardenTierBeds(items, tucked);
    expect(beds.map((b) => b.t)).toEqual([1, 2, 3, 4, 5]);
    expect(beds.map((b) => gardenBedName(b.t))).toEqual([
      'Starter',
      'Builder',
      'Scholar',
      'Master',
      'AI Level',
    ]);
    expect(beds.filter((b) => b.locked).map((b) => b.t)).toEqual([3, 4, 5]);
    expect(gardenModeTiles(items).map((m) => m.key)).toEqual(['rush', 'daily']);
  });

  it('keeps first-run as one Play bed — Daily / Rush stay tiles beside it', () => {
    const firstRun = buildMenu(new Set(), false, { currentTier: 1, nextPlay: true });
    expect(firstRun.items.map((it) => it.key)).toEqual(['tier-1', 'rush', 'daily']);
    expect(gardenTierBeds(firstRun.items, firstRun.tucked)).toHaveLength(1);
    expect(gardenTierBeds(firstRun.items, firstRun.tucked)[0]).toMatchObject({
      t: 1,
      current: true,
      locked: false,
    });
    expect(gardenModeTiles(firstRun.items).map((m) => m.key)).toEqual(['rush', 'daily']);
  });

  it('shows owned/total progress on the ring and a clear lock with no price or buy', () => {
    const { items, tucked } = buildMenu(startedBuilder, false, {
      currentTier: 2,
      nextPlay: false,
    });
    const beds = gardenTierBeds(items, tucked);
    const builderBed = beds.find((b) => b.t === 2)!;
    const starterBed = beds.find((b) => b.t === 1)!;
    const lockedBed = beds.find((b) => b.t === 3)!;
    expect(gardenRingLabel(starterBed)).toBe('✓');
    expect(gardenBedSub(starterBed)).toMatch(/\d+ of \d+ · done/);
    expect(gardenRingLabel(builderBed)).toBe(`${builderBed.done}/${builderBed.total}`);
    expect(gardenBedSub(builderBed)).toMatch(/\d+ of \d+|Next ·/);
    expect(gardenRingLabel(lockedBed)).toBe('🔒');
    expect(gardenBedSub(lockedBed)).toBe('Locked');
    expect(gardenBedIsKidSafe(gardenBedSub(lockedBed))).toBe(true);
    expect(gardenBedIsKidSafe(gardenRingLabel(lockedBed))).toBe(true);
    for (const bed of beds) {
      expect(gardenBedIsKidSafe(gardenBedSub(bed))).toBe(true);
      expect(gardenBedIsKidSafe(gardenBedName(bed.t))).toBe(true);
      expect(gardenBedSub(bed)).not.toMatch(/\$\d|add to cart|choose single|stripe/i);
    }
  });
});

describe('root garden map wiring', () => {
  it('renders the garden path in TierMenu and keeps Daily / Rush as mode tiles', () => {
    expect(tierMenu).toContain('ww-garden');
    expect(tierMenu).toContain('ww-garden-bed');
    expect(tierMenu).toContain('ww-garden-ring');
    expect(tierMenu).toContain('data-screen="root-garden"');
    expect(tierMenu).toContain('gardenBedName');
    expect(tierMenu).toContain('is-mode');
    expect(tierMenu).toContain('leadingModes');
    expect(tierMenu).toContain('trailingModes');
    expect(tierMenu).not.toContain('ww-menu-more');
    expect(home).toContain('TierMenu');
    expect(home).toContain('openAsk()');
    expect(app).toContain('<ForGrownupsDoor');
    expect(grownupsDoor).toContain('parentDoor(');
    expect(grownupsDoor).toContain('For grown-ups');
  });

  it('keeps the two-column Home grid and phone first-run one-tap Play Bio', () => {
    expect(css).toMatch(
      /\.ww-home-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(0,\s*1\.05fr\)/,
    );
    expect(css).toMatch(/\.ww-home\.is-first \.ww-menu-row\.is-mode\s*\{[^}]*display:\s*none/);
    expect(css).toMatch(/\.ww-garden-bed\s*\{[^}]*min-height:\s*64px/);
    expect(css).toMatch(/\.ww-garden-ring\s*\{/);
    expect(css).toMatch(/\.ww-garden-bed\.is-locked\s*\{[^}]*border-style:\s*dashed/);
    expect(polish).toContain('hides Daily / Rush on phone first-run');
  });

  it('does not put a buy or price control on locked garden beds', () => {
    expect(tierMenu).toContain('ww-garden-locklbl');
    expect(tierMenu).toContain('>Locked</span>');
    expect(tierMenu).not.toMatch(/\$49/);
    expect(gardenSrc).not.toMatch(/\$49/);
    expect(tierMenu).not.toContain('Choose Single');
    expect(gardenSrc).not.toContain('Choose Single');
    expect(tierMenu).not.toContain('Add to cart');
    expect(gardenSrc).not.toContain('Add to cart');
  });
});
