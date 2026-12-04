import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOTS, isRootOpenable, rootId, rootsInTier } from '../../data/roots';
import {
  continueDailyLabel,
  dailyDoneLead,
  dailyNextRoot,
  dailyResumePreview,
  dailySeed,
  dailyTilePreview,
  pickDailyRoots,
} from '../../core/daily';
import { buildDetailVM } from './detailVM';
import { buildMenu } from './menu';

const home = readFileSync(join(process.cwd(), 'src/ui/Home.tsx'), 'utf8');
const detail = readFileSync(join(process.cwd(), 'src/ui/home/detailVM.tsx'), 'utf8');
const panel = readFileSync(join(process.cwd(), 'src/ui/home/DetailPanel.tsx'), 'utf8');
const menu = readFileSync(join(process.cwd(), 'src/ui/home/TierMenu.tsx'), 'utf8');
const css = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');

function mediaBlock(source: string, query: string): string {
  const start = source.indexOf(`@media (${query})`);
  if (start < 0) throw new Error(`missing @media (${query})`);
  const open = source.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`unclosed @media (${query})`);
}

const T1 = ROOTS.filter((r) => isRootOpenable(rootId(r), false));
const starter = rootsInTier(1);
const starterDone = new Set(starter.map((r) => rootId(r)));
const builder = rootsInTier(2);
const firstBuilder = builder[0];
const secondBuilder = builder[1];
if (!firstBuilder || !secondBuilder) throw new Error('fixture: expected Builder roots');
const startedBuilder = new Set([...starterDone, rootId(firstBuilder)]);

const today = pickDailyRoots(T1, dailySeed('2026-09-01', 'kid-a'));
const preview = dailyTilePreview(today);

const dailyItem = buildMenu(startedBuilder, false, {
  currentTier: 1,
  dailyPreview: preview,
}).items.find((it) => it.kind === 'mode' && it.key === 'daily');
if (!dailyItem || dailyItem.kind !== 'mode') throw new Error('fixture: Daily tile missing');

describe('Home Daily tile: three names + one-line meanings before Start', () => {
  it('lists today\'s three Daily roots with their real one-line meanings', () => {
    expect(today).toHaveLength(5);
    expect(preview).toHaveLength(3);

    const vm = buildDetailVM(dailyItem, {
      dailyRoots: today,
      dailyDone: false,
      streak: 0,
      nextPlay: false,
      completed: startedBuilder,
      entitled: false,
    });

    expect(vm.samples).toHaveLength(3);
    expect(vm.sampleLines).toBe(true);
    expect(vm.samplesDone).toBeFalsy();
    expect(vm.samples.map((s) => s.root)).toEqual(today.slice(0, 3).map((r) => r.root));
    expect(vm.samples.map((s) => s.mean)).toEqual(today.slice(0, 3).map((r) => r.mean));
    for (const s of vm.samples) {
      expect(s.mean.length).toBeGreaterThan(0);
      expect(s.mean).not.toMatch(/\n/);
    }
    expect(vm.moreCount).toBe(2);
    expect(vm.primary.label).toMatch(/Start daily/);
    expect(vm.heroCta).toBeFalsy();
    expect(vm.sampleTap).toBe('daily');
  });

  it('names the next Daily root and peeks remaining — not the already-got first three', () => {
    const next = dailyNextRoot(today, 2);
    expect(next).toBeTruthy();
    const remaining = dailyResumePreview(today, 2);
    expect(remaining.map((l) => l.root)).toEqual(today.slice(2).map((r) => r.root));
    expect(remaining[0]?.root).toBe(next?.root);

    const midMenu = buildMenu(startedBuilder, false, {
      currentTier: 1,
      dailyPreview: remaining,
      dailyResumeQi: 2,
      dailyTotal: 5,
      dailyNextName: next?.root,
    });
    const midItem = midMenu.items.find((it) => it.kind === 'mode' && it.key === 'daily');
    expect(midItem?.kind).toBe('mode');
    if (midItem?.kind !== 'mode') throw new Error('fixture: Daily tile missing mid-run');
    expect(midItem.sub).toBe(`Next · ${next!.root}`);
    expect(midItem.sub).not.toMatch(/Continue ·|Start daily|Play again/);
    expect(midItem.badge).toBe('2/5');
    expect(midItem.resumeName).toBe(next!.root);
    expect(midItem.preview).toEqual(remaining);
    expect(midItem.previewDone).toBe(false);
    expect(midItem.previewResume).toBe(true);
    expect(midItem.preview?.map((p) => p.root)).not.toEqual(today.slice(0, 3).map((r) => r.root));

    const vm = buildDetailVM(midItem, {
      dailyRoots: today,
      dailyDone: false,
      dailyResumeQi: 2,
      dailyTotal: 5,
      streak: 0,
      nextPlay: false,
      completed: startedBuilder,
      entitled: false,
    });
    expect(vm.primary.label).toBe(continueDailyLabel(2, 5));
    expect(vm.primary.label).toBe('Continue Daily · 3 of 5 ›');
    expect(vm.primary.label).not.toMatch(/Start daily|Play again/);
    expect(vm.samples.map((s) => s.root)).toEqual(today.slice(2).map((r) => r.root));
    expect(vm.samples[0]?.root).toBe(next!.root);
    expect(vm.samplesDone).toBeFalsy();
    expect(vm.samplesNext).toBe(true);
    expect(vm.moreCount).toBe(0);
    expect(String(vm.lead)).toContain(`Next is ${next!.root}`);
    expect(String(vm.lead)).toContain(`${next!.mean}`);
    expect(String(vm.lead)).toContain('2 of 5 already yours');
    expect(vm.scene?.caption).toBe(`${next!.root} · ${next!.mean}`);
    expect(vm.heroCta).toBe(true);
    expect(vm.primary.label).toBe(continueDailyLabel(2, 5));
    expect(vm.sampleTap).toBe('daily');
  });

  it('does not invent a fake starter list when today\'s pick is empty', () => {
    const vm = buildDetailVM(dailyItem, {
      dailyRoots: [],
      dailyDone: false,
      streak: 0,
      nextPlay: false,
      completed: startedBuilder,
      entitled: false,
    });
    expect(vm.samples).toEqual([]);
    expect(vm.samples.map((s) => s.root)).not.toEqual(['Bio', 'Geo', 'Photo']);
  });

  it('keeps Play Bio first on the first-run board; Daily sits beside it', () => {
    const firstRun = buildMenu(new Set(), false, { currentTier: 1, nextPlay: true });
    expect(firstRun.items[0]?.key).toBe('tier-1');
    expect(firstRun.items.some((it) => it.kind === 'mode' && it.key === 'daily')).toBe(true);
  });

  it('renders name + meaning lines on the Daily tile before the Start CTA', () => {
    expect(home).toContain('dailyResumePreview');
    expect(home).toContain('dailyNextRoot');
    expect(home).toContain('isDailyResumeItem');
    expect(home).toContain('dailyResume: dailyResumeQi != null');
    expect(detail).toContain('dailyResumePreview');
    expect(detail).toContain('dailyNextRoot');
    expect(detail).toContain('continueDailyLabel');
    expect(detail).toContain('sampleLines: true');
    expect(panel).toContain('ww-samples${vm.sampleLines ? \' is-lines\' : \'\'}${vm.samplesDone ? \' is-done\' : \'\'}');
    expect(panel).toContain('<b>{s.root}</b>');
    expect(panel).toContain('{s.mean}');
    expect(menu).toContain('ww-daily-lines');
    expect(menu).toContain('ww-daily-line');
    expect(menu).toContain('is-next');
    expect(menu).toContain('{p.root}');
    expect(menu).toContain('{p.mean}');
    expect(panel).toContain('samplesNext');
    expect(panel).toContain('is-next');
    expect(panel).toContain('onSample');
    expect(panel).toContain('samplePeekLabel');
    expect(home).toContain('recapOpenForRoot');
    expect(home).toContain('onSample={vm.sampleTap ? onSamplePick : undefined}');

    const samplesAt = panel.indexOf('className={`ww-samples');
    const ctaAt = panel.indexOf('ww-detail-cta');
    expect(samplesAt).toBeGreaterThan(0);
    expect(ctaAt).toBeGreaterThan(samplesAt);
  });

  it('keeps the three lines readable on a phone-width viewport', () => {
    const phone = mediaBlock(css, 'max-width: 860px');
    expect(phone).toMatch(/\.ww-daily-lines\s*\{[^}]*display:\s*flex/);
    expect(phone).toMatch(/\.ww-daily-line\s*\{[^}]*display:\s*flex/);
    expect(phone).toMatch(/\.ww-daily-line\.is-done\s*\{[^}]*display:\s*flex/);
    expect(phone).toMatch(/\.ww-daily-line\.is-next\s*\{[^}]*display:\s*flex/);
    expect(phone).toMatch(/\.ww-samples\.is-lines\s*\{[^}]*display:\s*flex/);
    expect(phone).not.toMatch(/\.ww-daily-lines\s*\{[^}]*display:\s*none/);
    expect(phone).not.toMatch(/\.ww-daily-line\s*\{[^}]*display:\s*none/);
    expect(phone).not.toMatch(/\.ww-daily-line\.is-done\s*\{[^}]*display:\s*none/);
    expect(phone).not.toMatch(/\.ww-daily-line\.is-next\s*\{[^}]*display:\s*none/);
    expect(phone).not.toMatch(/\.ww-daily-mark\s*\{[^}]*display:\s*none/);
    expect(phone).not.toMatch(/\.ww-samples\.is-lines\s*\{[^}]*display:\s*none/);
    expect(css).toMatch(/\.ww-samples\.is-lines\s*\{/);
    expect(css).toMatch(/\.ww-daily-line\s*\{/);
    expect(css).toMatch(/\.ww-daily-line\.is-next/);
    expect(css).toMatch(/\.ww-daily-mark\s*\{/);
    expect(css).toMatch(/\.ww-schip\.is-next/);
    expect(phone).toMatch(/\.ww-samples\.is-lines \.ww-schip\.is-done\.is-tap\s*\{[^}]*display:\s*flex/);
    expect(phone).not.toMatch(/\.ww-schip\.is-done\.is-tap\s*\{[^}]*display:\s*none/);
    expect(css).toMatch(/button\.ww-schip\s*\{/);
  });
});

describe('Home Daily tile: done-state recap after Daily is banked', () => {
  const doneMenu = buildMenu(startedBuilder, false, {
    currentTier: 1,
    dailyPreview: preview,
    dailyDone: true,
    dailyStreak: 3,
  });
  const doneItem = doneMenu.items.find((it) => it.kind === 'mode' && it.key === 'daily');
  if (!doneItem || doneItem.kind !== 'mode') throw new Error('fixture: Daily tile missing when done');

  it('still lists today\'s three names + meanings — not a naked Play-again reset', () => {
    expect(doneItem.preview).toEqual(preview);
    expect(doneItem.preview?.map((p) => p.root)).toEqual(today.slice(0, 3).map((r) => r.root));
    expect(doneItem.preview?.map((p) => p.mean)).toEqual(today.slice(0, 3).map((r) => r.mean));
    expect(doneItem.preview?.map((p) => p.root)).not.toEqual(['Bio', 'Geo', 'Photo']);

    const vm = buildDetailVM(doneItem, {
      dailyRoots: today,
      dailyDone: true,
      streak: 3,
      nextPlay: false,
      completed: startedBuilder,
      entitled: true,
    });

    expect(vm.samples).toHaveLength(3);
    expect(vm.sampleLines).toBe(true);
    expect(vm.samplesDone).toBe(true);
    expect(vm.samples.map((s) => s.root)).toEqual(today.slice(0, 3).map((r) => r.root));
    expect(vm.samples.map((s) => s.mean)).toEqual(today.slice(0, 3).map((r) => r.mean));
    for (const s of vm.samples) {
      expect(s.mean.length).toBeGreaterThan(0);
      expect(s.mean).not.toMatch(/\n/);
    }
    expect(vm.lead).toBe(dailyDoneLead(3));
    expect(String(vm.lead)).not.toMatch(/Five fresh roots|keep your streak/i);
    expect(vm.primary.label).toBe(`Continue ${secondBuilder.root} ›`);
    expect(vm.primary.label).not.toMatch(/Play again|Start daily/);
    expect(vm.secondary?.label).toBe('Play again ›');
    expect(vm.heroCta).toBeFalsy();
    expect(vm.sampleTap).toBe('remember');
    expect(vm.samples.some((s) => s.owned === true || s.owned === false)).toBe(true);
    expect(vm.scene?.caption).toBe(secondBuilder.root);
    expect(vm.scene?.caption).not.toContain(secondBuilder.mean);
  });

  it('keeps Play again as Daily\'s own tap once today\'s learn is done', () => {
    const vm = buildDetailVM(doneItem, {
      dailyRoots: today,
      dailyDone: true,
      streak: 3,
      nextPlay: false,
      completed: startedBuilder,
      entitled: true,
      learnedToday: true,
    });
    expect(vm.primary.label).toMatch(/Play again/);
    expect(vm.primary.label).not.toMatch(/Continue |Keep going|Start daily/);
    expect(vm.secondary?.label).toBe('Browse roots');
    expect(vm.sampleTap).toBe('remember');
  });

  it('marks those three lines done with the existing Daily ✓ / DONE chrome', () => {
    expect(doneItem.badge).toBe('DONE');
    expect(doneItem.previewDone).toBe(true);
    expect(doneItem.sub).toBe(`Done · ${preview.map((p) => p.root).join(' · ')}`);
    expect(doneItem.sub).not.toMatch(/Five fresh roots|keep your streak/i);

    expect(menu).toContain('it.previewDone');
    expect(menu).toContain('ww-daily-mark');
    expect(menu).toContain('✓');
    expect(panel).toContain('vm.samplesDone');
    expect(panel).toContain('ww-daily-mark');
    expect(css).toMatch(/\.ww-daily-mark\s*\{[^}]*var\(--success\)/);
    expect(css).toMatch(/\.ww-daily-line\.is-done/);
    expect(css).toMatch(/\.ww-schip\.is-done/);
    expect(panel).toContain('is-tap');
    expect(panel).toContain('samplePeekLabel');
    expect(home).toContain('onSample={vm.sampleTap ? onSamplePick : undefined}');
  });

  it('does not drop the recap when Daily is done and the deal is empty', () => {
    const empty = buildMenu(startedBuilder, false, {
      currentTier: 1,
      dailyPreview: [],
      dailyDone: true,
    }).items.find((it) => it.kind === 'mode' && it.key === 'daily');
    expect(empty?.kind).toBe('mode');
    if (empty?.kind !== 'mode') throw new Error('expected Daily mode row');
    expect(empty.preview).toEqual([]);
    expect(empty.previewDone).toBe(false);

    const vm = buildDetailVM(empty, {
      dailyRoots: [],
      dailyDone: true,
      streak: 1,
      nextPlay: false,
      completed: startedBuilder,
      entitled: true,
    });
    expect(vm.samples).toEqual([]);
    expect(vm.samplesDone).toBe(false);
    expect(vm.samples.map((s) => s.root)).not.toEqual(['Bio', 'Geo', 'Photo']);
    expect(vm.primary.label).toBe(`Continue ${secondBuilder.root} ›`);
    expect(vm.secondary?.label).toBe('Play again ›');
  });
});

describe('Home Daily detail — a lapsed streak is not still on fire', () => {
  it('replaces keep-your-streak with the ended count', () => {
    const vm = buildDetailVM(dailyItem, {
      dailyRoots: today,
      dailyDone: false,
      streak: 0,
      streakEnded: 7,
      nextPlay: false,
      completed: startedBuilder,
      entitled: false,
    });
    expect(vm.lead).toBe(
      "Five fresh roots every day. Your 7-day streak ended — today's five start a new one.",
    );
    expect(vm.lead).not.toMatch(/keep your streak|🔥/);
  });

  it('still names a live streak that yesterday can keep', () => {
    const vm = buildDetailVM(dailyItem, {
      dailyRoots: today,
      dailyDone: false,
      streak: 7,
      nextPlay: false,
      completed: startedBuilder,
      entitled: false,
    });
    expect(vm.lead).toBe(
      "Five fresh roots every day. See the animation, tap what it means, keep your streak. You're on a 🔥 7-day streak.",
    );
  });
});
