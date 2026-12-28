/** @vitest-environment happy-dom */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { checkoutRecordFromStored } from '../core/checkoutRecord';
import { buildReceipt } from '../core/receipt';

const { createClientMock } = vi.hoisted(() => {
  function idleClient() {
    const chain: Record<string, unknown> = {};
    const done = async () => ({ data: null, error: null });
    chain.select = () => chain;
    chain.insert = () => chain;
    chain.update = () => chain;
    chain.upsert = () => chain;
    chain.delete = () => chain;
    chain.eq = () => chain;
    chain.is = () => chain;
    chain.in = () => chain;
    chain.order = () => chain;
    chain.limit = () => chain;
    chain.maybeSingle = done;
    chain.single = done;
    chain.then = (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) =>
      Promise.resolve({ data: [], error: null }).then(resolve, reject);
    return {
      auth: {
        getSession: async () => ({ data: { session: null }, error: null }),
        getUser: async () => ({ data: { user: null }, error: null }),
        signOut: async () => ({ error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
      from() {
        return chain;
      },
    };
  }
  return { createClientMock: vi.fn(idleClient) };
});

vi.mock('@supabase/supabase-js', () => ({ createClient: createClientMock }));

vi.mock('../core/profile', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/profile')>();
  return {
    ...actual,
    addStudentProfile: vi.fn(async (parentId: string, data: { nickname: string; avatar: string }) => ({
      id: 'stu_ada',
      parent_id: parentId,
      nickname: data.nickname,
      avatar: data.avatar,
      created_at: '2026-06-15T16:00:00.000Z',
      updated_at: '2026-06-15T16:00:00.000Z',
    })),
  };
});

vi.mock('../core/receipts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/receipts')>();
  return {
    ...actual,
    getLatestReceipt: vi.fn(async () => null),
    saveReceiptStudentName: vi.fn(async (_id: string, name: string) => actual.cleanStudentName(name)),
  };
});

import { App } from '../app/App';
import { useWondralStore } from '../app/store';
import { getLatestReceipt, saveReceiptStudentName } from '../core/receipts';
import { currentPurchaseClient } from '../../functions/api/stripe/purchaseClient';
import { runSignedTestPurchase } from '../../functions/api/stripe/runTestPurchase';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function sumAnswer(root: ParentNode): string {
  const match = (root.textContent ?? '').match(/What is (\d+) \+ (\d+)\?/);
  if (!match) throw new Error('gate did not ask a sum');
  return String(Number(match[1]) + Number(match[2]));
}

describe('test-mode purchase on the parent screen', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    createClientMock.mockImplementation(() => currentPurchaseClient());
    window.history.replaceState({}, '', '/');
    useWondralStore.setState({
      ...snapshot,
      authStatus: 'signed-out',
      authUser: null,
      profile: null,
      entitlement: null,
      entitlementLoaded: true,
      view: 'home',
      parentGateAt: null,
      pendingUpgrade: false,
      pendingRestore: false,
      askOpen: false,
      checkoutNotice: null,
      students: [],
      purchaseLookup: null,
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    reactRoot = createRoot(host);
  });

  afterEach(() => {
    vi.useRealTimers();
    act(() => {
      reactRoot?.unmount();
    });
    host?.remove();
    useWondralStore.setState(snapshot, true);
    vi.clearAllMocks();
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
    });
  }

  async function click(el: Element | null) {
    if (!el) throw new Error('missing click target');
    await act(async () => {
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  async function clickText(label: string) {
    const button = [...document.querySelectorAll('button')].find((el) => el.textContent === label);
    await click(button ?? null);
  }

  async function fill(selector: string, value: string) {
    const input = document.querySelector(selector);
    if (!(input instanceof HTMLInputElement)) throw new Error(`missing ${selector}`);
    await act(async () => {
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  function expectTall(label: string) {
    const button = [...document.querySelectorAll('button')].find((el) => el.textContent === label);
    expect(button, label).toBeTruthy();
    expect(button?.className).not.toContain('btn-sm');
  }

  it('shows the webhook receipt behind the gate, then adds the one student', async () => {
    const purchase = await runSignedTestPurchase();
    expect(purchase.retry).toBe('duplicate');
    expect(purchase.stripeUrls).toHaveLength(1);
    expect(purchase.stripeUrls[0]).toContain('/v1/payment_intents/pi_test_4242');
    expect(purchase.stripeUrls[0]).toContain('latest_charge');
    expect(purchase.entitlement).toMatchObject({ tier: 'single', seats: 1, status: 'active' });
    const printed = buildReceipt(checkoutRecordFromStored(purchase.receipt));
    expect(printed.totalPaid).toBe('$49.00');
    expect(printed.paymentMethod).toBe('Visa ****4242');
    expect(printed.seller).toBe('Thompson Education Apps LLC');

    let reads = 0;
    vi.mocked(getLatestReceipt).mockImplementation(async (parentId: string) => {
      expect(parentId).toBe(purchase.entitlement.parent_id);
      reads += 1;
      return reads >= 2 ? purchase.receipt : null;
    });

    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: purchase.entitlement.parent_id, email: 'parent@example.com', isAnonymous: false },
      entitlement: purchase.entitlement,
      entitlementLoaded: true,
      view: 'dashboard',
      parentGateAt: null,
      checkoutNotice: 'unlocked',
      students: [],
    });

    vi.useFakeTimers();
    await show();

    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.querySelector('[data-screen="parent-receipt"]')).toBeNull();
    expect(document.body.textContent).toContain('Payment received');
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).not.toContain('Visa');
    expect(document.body.textContent).not.toContain('Choose');
    expectTall('Continue');

    await fill('#ww-gate-answer', sumAnswer(document.body));
    await clickText('Continue');

    expect(document.querySelector('[data-screen="receipt-pending"]')).toBeTruthy();
    expect(document.body.textContent).toContain('Loading your receipt');
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).not.toContain('4242');
    expect(document.body.textContent).toContain('You’re unlocked');
    expect(document.body.textContent).toContain('one student');
    expectTall('Check again');
    expectTall('Add student');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });

    const screen = document.querySelector('[data-screen="parent-receipt"]');
    const unlocked = document.querySelector('[data-screen="unlocked"]');
    expect(screen).toBeTruthy();
    expect(unlocked?.textContent).toContain('Nothing renews');
    expect(unlocked?.textContent).toContain('It ends on its own');
    expect(unlocked?.textContent).not.toMatch(/\$/);
    expect(
      unlocked && screen && (unlocked.compareDocumentPosition(screen) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBeTruthy();
    expect(screen?.textContent).toContain(printed.seller);
    expect(screen?.textContent).toContain(printed.receiptNumber);
    expect(screen?.textContent).toContain(printed.item);
    expect(screen?.textContent).toContain('$49.00');
    expect(screen?.textContent).toContain('Visa ****4242');
    expect(screen?.textContent).toContain('Paid in full');
    expect(screen?.textContent).toContain('support@thompsoneducationapps.com');
    expect(screen?.textContent).not.toMatch(/mailing address|EIN/i);
    expectTall('Save student name');
    expectTall('Download PDF');

    await fill('#ww-student-nick', 'Ada');
    await clickText('Add student');

    expect(document.body.textContent).toContain('Ada');
    expect(document.body.textContent).toContain('This plan includes one student profile, and it is in use.');
    expect(document.querySelector('#ww-student-nick')).toBeNull();
    expect(document.body.textContent).toContain('Tap Start to open every root for this student.');
    expect(document.body.textContent).toContain('Use Ada on this receipt');
    const useAda = [...document.querySelectorAll('button')].find(
      (el) => el.textContent === 'Use Ada on this receipt',
    );
    expect(useAda?.className).not.toContain('btn-sm');
    await clickText('Use Ada on this receipt');
    expect(saveReceiptStudentName).toHaveBeenCalledWith(purchase.receipt.id, 'Ada');
    const named = [...document.querySelectorAll('dt')].find((el) => el.textContent === 'Student name');
    expect(named?.nextElementSibling?.textContent).toBe('Ada');
    expect(document.body.textContent).not.toContain('Use Ada on this receipt');
    // Start is the full learner row. Keep the 44px floor on that hit target.
    const start = document.querySelector('[data-start-student]');
    expect(start).toBeTruthy();
    expect(start?.textContent).toContain('Start');
    expect(readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8')).toMatch(
      /\.ww-student-start\s*\{[^}]*min-height:\s*64px/,
    );
    expect(
      [...document.querySelectorAll('.ww-dash-link')].some((el) => el.textContent === 'Back to learning'),
    ).toBe(true);
    expect(readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8')).toMatch(
      /\.ww-dash-link\s*\{[^}]*min-height:\s*44px/,
    );

    await click(start);
    expect(useWondralStore.getState().view).toBe('home');
    expect(document.body.textContent).toContain('For grown-ups');
    expect(document.querySelector('[data-screen="parent-receipt"]')).toBeNull();
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).not.toContain('Visa');
    expect(document.body.textContent).not.toContain('Choose');
    expect(document.body.textContent).not.toContain('Go Premium');

    await clickText('For grown-ups');
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).not.toContain('Visa');

    await fill('#ww-gate-answer', sumAnswer(document.body));
    await clickText('Continue');
    expect(document.body.textContent).toContain('Ada');
    expect(document.body.textContent).toContain(printed.receiptNumber);
    expect(document.body.textContent).toContain('$49.00');
    expect(document.body.textContent).not.toContain('Choose');
    expect(document.body.textContent).not.toContain('Family');
  });
});
