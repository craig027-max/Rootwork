/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SINGLE_SCHOLAR } from '../core/singleScholar';
import type { StoredReceipt } from '../core/receipts';

const row: StoredReceipt = {
  id: 'receipt-1',
  parent_id: 'parent_1',
  checkout_session_id: 'cs_test_1',
  receipt_number: 'WW-ABCD-EFGH',
  stripe_payment_intent_id: 'pi_1',
  purchased_at: '2026-03-15T18:00:00.000Z',
  term_start: '2026-03-15',
  item: SINGLE_SCHOLAR.item,
  base_cents: 4900,
  discount_cents: 0,
  tax_cents: 0,
  fee_cents: 0,
  total_paid_cents: 4900,
  card_brand: 'Visa',
  card_last4: '4242',
  student_name: null,
};

vi.mock('../core/receipts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/receipts')>();
  return {
    ...actual,
    getLatestReceipt: vi.fn(async () => row),
    saveReceiptStudentName: vi.fn(async (_id: string, name: string) => actual.cleanStudentName(name)),
  };
});

import { App } from '../app/App';
import { useWondralStore } from '../app/store';
import { SUPPORT_EMAIL, buildReceipt, receiptLines } from '../core/receipt';
import { pdfTextLines } from '../core/receiptPdf';
import { ReceiptPanel } from './ReceiptPanel';
import { getLatestReceipt, recordFromStored, saveReceiptStudentName } from '../core/receipts';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function textOf(label: string): string {
  const term = [...document.querySelectorAll('dt')].find((el) => el.textContent === label);
  return term?.nextElementSibling?.textContent ?? '';
}

describe('parent receipt on screen', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  let lastBlob: Blob | null = null;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    reactRoot = createRoot(host);
    lastBlob = null;
    vi.spyOn(URL, 'createObjectURL').mockImplementation((value) => {
      lastBlob = value as Blob;
      return 'blob:receipt';
    });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  afterEach(() => {
    act(() => {
      reactRoot?.unmount();
    });
    host?.remove();
    reactRoot = null;
    host = null;
    vi.restoreAllMocks();
  });

  async function renderPanel() {
    await act(async () => {
      reactRoot?.render(<ReceiptPanel row={row} />);
    });
  }

  it('prints the purchase without an address, and keeps tap targets at 44px', async () => {
    await renderPanel();
    const screen = document.querySelector('[data-screen="parent-receipt"]');
    expect(screen).toBeTruthy();
    expect(textOf('Seller')).toBe('Thompson Education Apps LLC');
    expect(textOf('Brand')).toBe('Wondral Words');
    expect(textOf('Receipt')).toBe('WW-ABCD-EFGH');
    expect(textOf('Purchase date')).toBe('03/15/2026');
    expect(textOf('Item')).toBe(SINGLE_SCHOLAR.item);
    expect(textOf('Service term')).toBe('03/15/2026 to 03/15/2027');
    expect(textOf('Base price')).toBe('$49.00');
    expect(textOf('Total paid')).toBe('$49.00');
    expect(textOf('Payment method')).toBe('Visa ****4242');
    expect(textOf('Status')).toBe('Paid in full');
    expect(textOf('Contact')).toBe('support@thompsoneducationapps.com');
    expect(textOf('Student name')).toBe('');
    const text = screen?.textContent ?? '';
    expect(text).not.toMatch(/mailing address|EIN|street/i);
    expect(text).not.toMatch(/\d{5,}/);

    const buttons = [...(screen?.querySelectorAll('button') ?? [])];
    expect(buttons.map((button) => button.textContent)).toEqual([
      'Save student name',
      'Download PDF',
      'Copy receipt',
      'Copy receipt number',
    ]);
    for (const button of buttons) expect(button.className).not.toContain('btn-sm');
    const mail = screen?.querySelector('[data-action="email-receipt"]');
    expect(mail).toBeInstanceOf(HTMLAnchorElement);
    expect(mail?.textContent).toBe('Email this receipt');
    expect(mail?.className).toContain('btn');
    expect(mail?.className).not.toContain('btn-sm');
    const href = mail?.getAttribute('href') ?? '';
    expect(href.startsWith(`mailto:${SUPPORT_EMAIL}?`)).toBe(true);
    expect(decodeURIComponent(href)).toContain('WW-ABCD-EFGH');
    expect(decodeURIComponent(href)).not.toContain('Parent account');

    const css = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
    expect(css).toMatch(/\.ww-receipt \.ww-input\s*\{[^}]*min-height:\s*44px/);
    expect(css).toMatch(/\.ww-receipt-actions \.btn\s*\{[^}]*min-height:\s*44px/);
    expect(css).toMatch(/\.ww-receipt dd\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(screen?.querySelector('[data-action="use-learner"]')).toBeNull();
  });

  it('writes the one learner onto a blank receipt and leaves a saved name alone', async () => {
    await act(async () => {
      reactRoot?.render(
        <ReceiptPanel
          row={row}
          learners={[
            { id: 'stu_star', name: 'Ada 🌟' },
            { id: 'stu_ada', name: 'Ada' },
            { id: 'stu_ada_2', name: 'Ada' },
          ]}
        />,
      );
    });
    const offers = [...document.querySelectorAll('[data-action="use-learner"]')];
    expect(offers.map((button) => button.textContent)).toEqual(['Use Ada on this receipt']);
    expect(offers[0]?.className).not.toContain('btn-sm');
    expect(offers[0]?.textContent).not.toMatch(/\$|refund/i);

    await act(async () => {
      (offers[0] as HTMLButtonElement).click();
    });
    expect(saveReceiptStudentName).toHaveBeenCalledWith('receipt-1', 'Ada');
    expect(textOf('Student name')).toBe('Ada');
    expect(document.querySelector('[data-action="use-learner"]')).toBeNull();
  });

  it('does not offer another learner when a name is already on the receipt', async () => {
    await act(async () => {
      reactRoot?.render(
        <ReceiptPanel row={{ ...row, student_name: 'Bea' }} learners={[{ id: 'stu_ada', name: 'Ada' }]} />,
      );
    });
    expect(textOf('Student name')).toBe('Bea');
    expect(document.querySelector('[data-action="use-learner"]')).toBeNull();
  });

  it('saves an optional student name and downloads a PDF of the same receipt', async () => {
    await renderPanel();
    const input = document.querySelector('#ww-receipt-student');
    if (!(input instanceof HTMLInputElement)) throw new Error('missing student name');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(input, 'Ada');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const save = [...document.querySelectorAll('button')].find((button) => button.textContent === 'Save student name');
    await act(async () => {
      save?.click();
    });
    expect(saveReceiptStudentName).toHaveBeenCalledWith('receipt-1', 'Ada');
    expect(textOf('Student name')).toBe('Ada');

    const links: HTMLAnchorElement[] = [];
    const original = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((tag: string, options?: ElementCreationOptions) => {
      const el = original(tag, options);
      if (String(tag).toLowerCase() === 'a') links.push(el as HTMLAnchorElement);
      return el;
    }) as typeof document.createElement);
    const download = [...document.querySelectorAll('button')].find((button) => button.textContent === 'Download PDF');
    await act(async () => {
      download?.click();
    });
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(links.at(-1)?.download).toBe('Wondral-Words-WW-ABCD-EFGH.pdf');
    const saved = pdfTextLines(new Uint8Array(await lastBlob!.arrayBuffer())).join('\n');
    expect(saved).toContain('Student name Ada');
    expect(saved).not.toContain('Parent account');
    expect(saved).toContain(`Contact ${SUPPORT_EMAIL}`);
  });

  it('names the signed-in parent and copies the receipt number', async () => {
    const snapshot = useWondralStore.getState();
    useWondralStore.setState({
      authUser: { id: 'parent_1', email: 'parent@example.com', isAnonymous: false },
    });
    let finishCopy = () => {};
    const writeText = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishCopy = resolve;
        }),
    );
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    try {
      await renderPanel();
      expect(textOf('Parent account')).toBe('parent@example.com');
      const mail = document.querySelector('[data-action="email-receipt"]');
      expect(mail).toBeInstanceOf(HTMLAnchorElement);
      const decoded = decodeURIComponent(mail?.getAttribute('href') ?? '');
      expect(decoded).toContain('Parent account parent@example.com');
      const accountAt = decoded.indexOf('Parent account parent@example.com');
      const contactAt = decoded.indexOf(`Contact ${SUPPORT_EMAIL}`);
      expect(accountAt).toBeGreaterThan(decoded.indexOf('Student name'));
      expect(contactAt).toBeGreaterThan(accountAt);
      expect(decoded).toContain('support@thompsoneducationapps.com');
      expect(decoded.toLowerCase()).not.toContain('refund');

      const copyAll = [...document.querySelectorAll('button')].find(
        (button) => button.textContent === 'Copy receipt',
      );
      expect(copyAll?.className).not.toContain('btn-sm');
      await act(async () => {
        copyAll?.click();
      });
      const copiedLines = receiptLines(
        buildReceipt(recordFromStored(row)),
        'parent@example.com',
      ).join('\n');
      expect(writeText).toHaveBeenCalledWith(copiedLines);
      expect(copiedLines.indexOf('Parent account parent@example.com')).toBeGreaterThan(
        copiedLines.indexOf('Student name'),
      );
      expect(copiedLines.indexOf(`Contact ${SUPPORT_EMAIL}`)).toBeGreaterThan(
        copiedLines.indexOf('Parent account parent@example.com'),
      );
      await act(async () => {
        finishCopy();
        await Promise.resolve();
      });
      expect(copyAll?.textContent).toBe('Copied');
      writeText.mockClear();
      let finishNumber = () => {};
      writeText.mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            finishNumber = resolve;
          }),
      );

      const copy = [...document.querySelectorAll('button')].find(
        (button) => button.textContent === 'Copy receipt number',
      );
      await act(async () => {
        copy?.click();
      });
      expect(writeText).toHaveBeenCalledWith('WW-ABCD-EFGH');
      await act(async () => {
        finishNumber();
        await Promise.resolve();
      });
      expect(copy?.textContent).toBe('Copied');
      expect(copyAll?.textContent).toBe('Copy receipt');

      const download = [...document.querySelectorAll('button')].find(
        (button) => button.textContent === 'Download PDF',
      );
      await act(async () => {
        download?.click();
      });
      const saved = pdfTextLines(new Uint8Array(await lastBlob!.arrayBuffer())).join('\n');
      expect(saved.indexOf('Parent account parent@example.com')).toBeGreaterThan(saved.indexOf('Student name'));
      expect(saved.indexOf(`Contact ${SUPPORT_EMAIL}`)).toBeGreaterThan(
        saved.indexOf('Parent account parent@example.com'),
      );
      expect(saved).toContain('Visa ****4242');
      expect(saved).not.toMatch(/mailing address|EIN/);
    } finally {
      useWondralStore.setState(snapshot, true);
    }
  });

  it('keeps the receipt number on screen when the copy fails', async () => {
    let failCopy = () => {};
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn(
          () =>
            new Promise<void>((_resolve, reject) => {
              failCopy = () => reject(new Error('denied'));
            }),
        ),
      },
    });
    await renderPanel();
    const copy = [...document.querySelectorAll('button')].find(
      (button) => button.textContent === 'Copy receipt number',
    );
    await act(async () => {
      copy?.click();
    });
    await act(async () => {
      failCopy();
      await Promise.resolve();
    });
    expect(document.body.textContent).toContain('Could not copy the receipt number');
    expect(textOf('Receipt')).toBe('WW-ABCD-EFGH');
    expect(copy?.textContent).toBe('Copy receipt number');
  });
});

describe('a kid does not see the receipt', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    window.history.replaceState({}, '', '/');
    useWondralStore.setState({
      ...snapshot,
      authStatus: 'authenticated',
      authUser: { id: 'parent_1', email: 'parent@example.com', isAnonymous: false },
      entitlementLoaded: true,
      view: 'home',
      parentGateAt: null,
      askOpen: false,
      checkoutNotice: null,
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
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  it('hides the purchase behind the grown-up gate', async () => {
    useWondralStore.setState({
      students: [
        {
          id: 'stu_ada',
          parent_id: 'parent_1',
          nickname: 'Ada',
          avatar: '🦊',
          created_at: '2026-06-15T16:00:00.000Z',
          updated_at: '2026-06-15T16:00:00.000Z',
        },
      ],
    });
    await show();
    expect(document.body.textContent).not.toContain('Thompson Education');
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).not.toContain('Use Ada on this receipt');
    expect(document.querySelector('[data-screen="parent-receipt"]')).toBeNull();

    await act(async () => {
      useWondralStore.setState({ view: 'dashboard' });
    });
    await show();
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).not.toContain('Visa');
    expect(document.body.textContent).not.toContain('Email this receipt');
    expect(document.body.textContent).not.toContain('Copy receipt');
    expect(document.body.textContent).not.toContain('Use Ada on this receipt');
    expect(document.querySelector('[data-screen="parent-receipt"]')).toBeNull();

    await act(async () => {
      useWondralStore.setState({ parentGateAt: Date.now() });
    });
    await show();
    expect(document.querySelector('[data-screen="parent-receipt"]')).toBeTruthy();
    expect(document.body.textContent).toContain('Visa ****4242');
    expect(document.body.textContent).toContain('$49.00');
    expect(document.body.textContent).toContain('Parent account');
    expect(document.body.textContent).toContain('parent@example.com');
    expect(document.body.textContent).toContain('Email this receipt');
    expect(document.querySelector('[data-action="copy-receipt"]')?.textContent).toBe('Copy receipt');
    expect(document.body.textContent).toContain('Use Ada on this receipt');
    expect(document.querySelector('[data-action="email-receipt"]')).toBeTruthy();
    const useAda = document.querySelector('[data-action="use-learner"]');
    expect(useAda?.className).not.toContain('btn-sm');
  });

  it('shows the receipt once the webhook writes it, still behind the grown-up gate', async () => {
    vi.useFakeTimers();
    try {
      vi.mocked(getLatestReceipt).mockReset();
      vi.mocked(getLatestReceipt).mockResolvedValueOnce(null).mockResolvedValueOnce(row);
      useWondralStore.setState({ checkoutNotice: 'unlocked', view: 'dashboard', parentGateAt: null });
      await show();
      expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
      expect(document.querySelector('[data-screen="receipt-pending"]')).toBeNull();
      expect(document.body.textContent).not.toContain('$49');
      expect(document.body.textContent).not.toContain('Visa');

      await act(async () => {
        useWondralStore.setState({ parentGateAt: Date.now() });
      });
      await show();
      expect(document.querySelector('[data-screen="receipt-pending"]')).toBeTruthy();
      expect(document.body.textContent).toContain('Loading your receipt');
      expect(document.body.textContent).not.toContain('$49');
      expect(document.body.textContent).not.toContain('4242');
      const again = [...document.querySelectorAll('button')].find((button) => button.textContent === 'Check again');
      expect(again).toBeTruthy();
      expect(again?.className).not.toContain('btn-sm');

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1500);
      });
      expect(document.querySelector('[data-screen="parent-receipt"]')).toBeTruthy();
      expect(document.body.textContent).toContain('Visa ****4242');
      expect(document.body.textContent).toContain('$49.00');
      expect(document.body.textContent).toContain('Thompson Education Apps LLC');
    } finally {
      vi.mocked(getLatestReceipt).mockReset();
      vi.mocked(getLatestReceipt).mockImplementation(async () => row);
      vi.useRealTimers();
    }
  });
});
