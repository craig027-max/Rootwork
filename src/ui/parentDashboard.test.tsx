/** @vitest-environment happy-dom */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Entitlement, StudentProfile } from '../core/supabase';
import { EMPTY_STATS } from '../core/stats';

const { renameStudentProfile, deleteStudentProfile, addStudentProfile } = vi.hoisted(() => ({
  renameStudentProfile: vi.fn(),
  deleteStudentProfile: vi.fn(),
  addStudentProfile: vi.fn(),
}));

vi.mock('../core/profile', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/profile')>();
  return {
    ...actual,
    renameStudentProfile,
    deleteStudentProfile,
    addStudentProfile,
  };
});

vi.mock('../core/progress', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/progress')>();
  return {
    ...actual,
    getAllStudentProgress: vi.fn(async () => []),
  };
});

vi.mock('../core/receipts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/receipts')>();
  return {
    ...actual,
    getLatestReceipt: vi.fn(async () => null),
  };
});

import { ParentDashboard } from './ParentDashboard';
import { useWondralStore } from '../app/store';
import { paywallCarryOverLine } from '../core/paywallSummary';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function entitlement(seats = 4): Entitlement {
  return {
    id: 'ent',
    parent_id: 'parent-1',
    tier: 'multi',
    seats,
    status: 'active',
    source: 'manual',
    stripe_customer_id: null,
    stripe_payment_intent_id: null,
    granted_at: '2026-01-01T00:00:00.000Z',
    expires_at: '2027-01-01T00:00:00.000Z',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  };
}

function student(id: string, nickname: string): StudentProfile {
  return {
    id,
    parent_id: 'parent-1',
    nickname,
    avatar: '🦊',
    created_at: '2026-06-01T00:00:00.000Z',
    updated_at: '2026-06-01T00:00:00.000Z',
  };
}

describe('ParentDashboard inline student management', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    renameStudentProfile.mockReset();
    deleteStudentProfile.mockReset();
    addStudentProfile.mockReset();
    useWondralStore.setState({
      ...snapshot,
      authStatus: 'authenticated',
      authUser: { id: 'parent-1', email: 'parent@example.com', isAnonymous: false },
      entitlement: entitlement(),
      entitlementLoaded: true,
      students: [student('stu-sam', 'Sam'), student('stu-ada', 'Ada')],
      activeStudentId: null,
      checkoutNotice: null,
      completedRoots: new Set(),
      stats: { ...EMPTY_STATS },
      view: 'dashboard',
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    reactRoot = createRoot(host);
  });

  afterEach(() => {
    act(() => {
      reactRoot?.unmount();
    });
    host?.remove();
    useWondralStore.setState(snapshot, true);
    vi.clearAllMocks();
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<ParentDashboard />);
    });
  }

  async function clickText(label: string, root: ParentNode = document.body) {
    const button = [...root.querySelectorAll('button')].find((el) => el.textContent === label);
    if (!button) throw new Error(`missing button: ${label}`);
    await act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  function card(id: string): HTMLElement {
    const el = document.querySelector(`[data-student-card="${id}"]`);
    if (!(el instanceof HTMLElement)) throw new Error(`missing card ${id}`);
    return el;
  }

  async function fill(selector: string, value: string) {
    const input = document.querySelector(selector);
    if (!(input instanceof HTMLInputElement)) throw new Error(`missing ${selector}`);
    await fillInput(input, value);
  }

  async function fillInput(input: HTMLInputElement, value: string) {
    await act(async () => {
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  function cardInput(id: string): HTMLInputElement {
    const input = card(id).querySelector('input');
    if (!(input instanceof HTMLInputElement)) throw new Error(`missing input in ${id}`);
    return input;
  }

  it('does not use browser prompt or confirm dialogs', () => {
    const src = readFileSync(join(process.cwd(), 'src/ui/ParentDashboard.tsx'), 'utf8');
    expect(src).not.toContain('window.prompt');
    expect(src).not.toContain('window.confirm');
  });

  it('starts a learner from the full roster row', async () => {
    await show();
    const start = card('stu-sam').querySelector('[data-start-student="stu-sam"]');
    expect(start).toBeTruthy();
    expect(start?.textContent).toContain('Sam');
    expect(start?.textContent).toContain('Start');
    expect(card('stu-sam').textContent).not.toContain('Learning as');
    await act(async () => {
      start?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(useWondralStore.getState().activeStudentId).toBe('stu-sam');
    expect(useWondralStore.getState().view).toBe('home');
  });

  it('renames inline with save, cancel, enter, escape, and errors', async () => {
    renameStudentProfile.mockImplementation(async (id: string, nickname: string) =>
      student(id, nickname),
    );

    await show();
    await clickText('Rename', card('stu-sam'));
    expect(card('stu-sam').querySelector('[data-inline="rename"]')).toBeTruthy();

    const renameInput = cardInput('stu-sam');
    expect(renameInput.value).toBe('Sam');

    await fillInput(renameInput, 'Samantha');
    await clickText('Save', card('stu-sam'));
    expect(renameStudentProfile).toHaveBeenCalledWith('stu-sam', 'Samantha');
    expect(card('stu-sam').querySelector('[data-inline="rename"]')).toBeNull();
    expect(card('stu-sam').textContent).toContain('Samantha');

    await clickText('Rename', card('stu-sam'));
    await fillInput(cardInput('stu-sam'), 'Other');
    await clickText('Cancel', card('stu-sam'));
    expect(renameStudentProfile).toHaveBeenCalledTimes(1);
    expect(card('stu-sam').textContent).toContain('Samantha');

    await clickText('Rename', card('stu-ada'));
    expect(card('stu-sam').querySelector('[data-inline="rename"]')).toBeNull();
    expect(card('stu-ada').querySelector('[data-inline="rename"]')).toBeTruthy();

    renameStudentProfile.mockRejectedValueOnce(new Error('Offline'));
    await fillInput(cardInput('stu-ada'), 'Adelaide');
    await clickText('Save', card('stu-ada'));
    const alert = card('stu-ada').querySelector('[role="alert"]');
    expect(alert?.textContent).toBe('Offline');
    expect(card('stu-ada').querySelector('[data-inline="rename"]')).toBeTruthy();

    await fillInput(cardInput('stu-ada'), 'Adelaide');
    const form = card('stu-ada').querySelector('form');
    await act(async () => {
      form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(renameStudentProfile).toHaveBeenCalledWith('stu-ada', 'Adelaide');

    await clickText('Rename', card('stu-sam'));
    const escapeInput = cardInput('stu-sam');
    await act(async () => {
      escapeInput?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(card('stu-sam').querySelector('[data-inline="rename"]')).toBeNull();
  });

  it('confirms remove inline with cancel and errors', async () => {
    deleteStudentProfile.mockResolvedValue(undefined);

    await show();
    await clickText('Remove', card('stu-sam'));
    const panel = card('stu-sam').querySelector('[data-inline="remove"]');
    expect(panel?.textContent).toContain('Remove Sam?');
    expect(panel?.textContent).toContain('progress will be deleted');

    await clickText('Cancel', card('stu-sam'));
    expect(deleteStudentProfile).not.toHaveBeenCalled();
    expect(useWondralStore.getState().students).toHaveLength(2);

    await clickText('Remove', card('stu-sam'));
    deleteStudentProfile.mockRejectedValueOnce(new Error('Could not delete'));
    await clickText('Confirm remove', card('stu-sam'));
    expect(card('stu-sam').querySelector('[role="alert"]')?.textContent).toBe('Could not delete');
    expect(useWondralStore.getState().students).toHaveLength(2);

    deleteStudentProfile.mockResolvedValue(undefined);
    await clickText('Confirm remove', card('stu-sam'));
    expect(deleteStudentProfile).toHaveBeenCalledWith('stu-sam');
    expect(useWondralStore.getState().students.map((s) => s.nickname)).toEqual(['Ada']);
  });

  it('adds a student when enter is pressed in the add form', async () => {
    addStudentProfile.mockResolvedValue(student('stu-new', 'River'));

    useWondralStore.setState({
      students: [],
      entitlement: entitlement(4),
      completedRoots: new Set(['bio']),
      stats: { ...EMPTY_STATS, xp: 12, streakCurrent: 1 },
    });

    await show();
    await fill('#ww-student-nick', 'River');
    const nick = document.querySelector('#ww-student-nick');
    await act(async () => {
      nick
        ?.closest('form')
        ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(addStudentProfile).toHaveBeenCalled();
    expect(useWondralStore.getState().students[0]?.nickname).toBe('River');
  });

  it('shows the free-play carry-over callout only for the first student with local progress', async () => {
    const progress = {
      completedRootCount: 2,
      xp: 50,
      streakCurrent: 1,
    };
    const line = paywallCarryOverLine(progress);
    expect(line).toBeTruthy();

    useWondralStore.setState({
      students: [],
      completedRoots: new Set(['bio', 'pyro']),
      stats: { ...EMPTY_STATS, xp: 50, streakCurrent: 1 },
    });
    await show();
    const callout = document.querySelector('[data-callout="free-play-carry"]');
    expect(callout?.textContent).toBe(line);

    useWondralStore.setState({
      students: [],
      completedRoots: new Set(),
      stats: { ...EMPTY_STATS },
    });
    await show();
    expect(document.querySelector('[data-callout="free-play-carry"]')).toBeNull();

    useWondralStore.setState({
      students: [student('stu-sam', 'Sam')],
      completedRoots: new Set(['bio']),
      stats: { ...EMPTY_STATS, xp: 40, streakCurrent: 2 },
    });
    await show();
    expect(document.querySelector('[data-callout="free-play-carry"]')).toBeNull();
  });
});