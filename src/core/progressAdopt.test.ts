/** @vitest-environment happy-dom */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getCurrentUser, from } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  from: vi.fn(),
}));

vi.mock('./auth', () => ({ getCurrentUser }));
vi.mock('./supabase', () => ({
  supabase: { from },
  hasSupabaseConfig: true,
}));

import { adoptFreePlayProgress } from './progress';

interface ProgressRow {
  user_id: string;
  student_id: string | null;
  lesson_id: string;
  completed: boolean;
}

let rows: ProgressRow[] = [];
let updateError: { code: string; message: string } | null = null;
let updates = 0;

function install() {
  from.mockImplementation((table: string) => {
    if (table !== 'lesson_progress') throw new Error(`unexpected table ${table}`);
    const filters: { col: string; val: unknown }[] = [];
    let op: 'select' | 'update' = 'select';
    let patch: Partial<ProgressRow> = {};
    const api = {
      select() {
        op = 'select';
        return api;
      },
      update(row: Partial<ProgressRow>) {
        op = 'update';
        patch = row;
        return api;
      },
      eq(col: string, val: unknown) {
        filters.push({ col, val });
        return api;
      },
      is(col: string, val: unknown) {
        filters.push({ col, val });
        return api;
      },
      order() {
        return api;
      },
      then(resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) {
        const matches = (row: ProgressRow) =>
          filters.every((filter) => (row as unknown as Record<string, unknown>)[filter.col] === filter.val);
        if (op === 'update') {
          updates += 1;
          if (updateError) return Promise.resolve({ data: null, error: updateError }).then(resolve, reject);
          rows = rows.map((row) => (matches(row) ? { ...row, ...patch } : row));
          return Promise.resolve({ data: null, error: null }).then(resolve, reject);
        }
        const data = rows.filter(matches);
        return Promise.resolve({ data, error: null }).then(resolve, reject);
      },
    };
    return api;
  });
}

describe('adoptFreePlayProgress', () => {
  beforeEach(() => {
    rows = [];
    updates = 0;
    updateError = null;
    from.mockReset();
    getCurrentUser.mockReset();
    getCurrentUser.mockResolvedValue({ id: 'parent-1' });
    localStorage.clear();
    install();
  });

  it('moves free-play rows onto a student who has none', async () => {
    rows.push(
      { user_id: 'parent-1', student_id: null, lesson_id: 'bio', completed: true },
      { user_id: 'parent-1', student_id: null, lesson_id: 'geo', completed: true },
      { user_id: 'other', student_id: null, lesson_id: 'aqua', completed: true },
    );
    await expect(adoptFreePlayProgress('stu-1')).resolves.toBe('adopted');
    expect(rows.filter((row) => row.user_id === 'parent-1').every((row) => row.student_id === 'stu-1')).toBe(
      true,
    );
    expect(rows.find((row) => row.lesson_id === 'aqua')?.student_id).toBeNull();
  });

  it('does not move free-play onto a student who already has rows', async () => {
    rows.push(
      { user_id: 'parent-1', student_id: 'stu-1', lesson_id: 'geo', completed: true },
      { user_id: 'parent-1', student_id: null, lesson_id: 'bio', completed: true },
    );
    await expect(adoptFreePlayProgress('stu-1')).resolves.toBe('skipped');
    expect(updates).toBe(0);
    expect(rows.find((row) => row.lesson_id === 'bio')?.student_id).toBeNull();
    expect(rows.find((row) => row.lesson_id === 'geo')?.student_id).toBe('stu-1');
  });

  it('is idempotent and does not throw on a unique conflict', async () => {
    rows.push({ user_id: 'parent-1', student_id: null, lesson_id: 'bio', completed: true });
    await adoptFreePlayProgress('stu-1');
    expect(rows[0]?.student_id).toBe('stu-1');
    await expect(adoptFreePlayProgress('stu-1')).resolves.toBe('skipped');

    rows.push({ user_id: 'parent-1', student_id: null, lesson_id: 'pyro', completed: true });
    rows = rows.filter((row) => row.student_id !== 'stu-1');
    updateError = { code: '23505', message: 'duplicate key value violates unique constraint' };
    await expect(adoptFreePlayProgress('stu-1')).resolves.toBe('skipped');
  });

  it('skips when signed out', async () => {
    getCurrentUser.mockResolvedValue(null);
    rows.push({ user_id: 'parent-1', student_id: null, lesson_id: 'bio', completed: true });
    await expect(adoptFreePlayProgress('stu-1')).resolves.toBe('skipped');
    expect(from).not.toHaveBeenCalled();
  });
});
