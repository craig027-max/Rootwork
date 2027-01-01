/** @vitest-environment happy-dom */
import { afterEach, describe, expect, it } from 'vitest';
import {
  dashboardCountsKey,
  readDashboardCounts,
  writeDashboardCounts,
} from './dashboardCounts';

afterEach(() => {
  localStorage.clear();
});

describe('dashboard counts SWR cache', () => {
  it('round-trips per-parent counts and ignores another parent', () => {
    writeDashboardCounts('parent-a', { 'stu-sam': 4, 'stu-ada': 1 });
    expect(readDashboardCounts('parent-a')).toEqual({ 'stu-sam': 4, 'stu-ada': 1 });
    expect(readDashboardCounts('parent-b')).toBeNull();
    expect(localStorage.getItem(dashboardCountsKey('parent-a'))).toContain('stu-sam');
  });

  it('returns null for missing or corrupt cache', () => {
    expect(readDashboardCounts('parent-a')).toBeNull();
    localStorage.setItem(dashboardCountsKey('parent-a'), '{nope');
    expect(readDashboardCounts('parent-a')).toBeNull();
  });
});
