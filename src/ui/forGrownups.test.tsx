/** @vitest-environment happy-dom */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../app/App';
import { useWondralStore } from '../app/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const css = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
const door = readFileSync(join(process.cwd(), 'src/ui/ForGrownups.tsx'), 'utf8');

function buttonRule(): string {
  const match = css.match(/\.ww-for-grownups button\s*\{[^}]*\}/);
  if (!match) throw new Error('missing .ww-for-grownups button rule');
  return match[0];
}

describe('For grown-ups is findable without looking like a store', () => {
  it('uses a readable size, primary contrast, and a 44px tap', () => {
    const rule = buttonRule();
    expect(rule).toMatch(/font-size:\s*var\(--fs-base\)/);
    expect(rule).toMatch(/color:\s*var\(--text-primary\)/);
    expect(rule).toMatch(/min-height:\s*44px/);
    expect(rule).toMatch(/min-width:\s*44px/);
    expect(rule).not.toMatch(/var\(--fs-xs\)/);
    expect(rule).not.toMatch(/var\(--text-muted\)/);
  });

  it('stays a plain door into the grown-up check, with a small icon', () => {
    expect(door).toContain("{'For grown-ups'}");
    expect(door).toContain('parentDoor(');
    expect(door).toContain('ww-for-grownups-icon');
    expect(door).toContain('<svg');
    expect(door).not.toMatch(/\$|Go Premium/);
    expect(door).not.toContain('href=');
  });
});

describe('For grown-ups sits in the Home top bar', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as typeof HTMLCanvasElement.prototype.getContext;
    useWondralStore.setState({
      authStatus: 'signed-out',
      authUser: null,
      entitlement: null,
      entitlementLoaded: true,
      currentRootId: null,
      view: 'home',
      askOpen: false,
      parentGateAt: null,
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
    reactRoot = null;
    host = null;
    useWondralStore.setState(snapshot, true);
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
    });
  }

  it('renders an icon-labeled door in the top bar, with no buy path', async () => {
    await show();
    const doorBtn = [...document.querySelectorAll('.ww-topbar button')].find(
      (button) => button.textContent === 'For grown-ups',
    );
    expect(doorBtn).toBeTruthy();
    expect(doorBtn?.querySelector('svg')).toBeTruthy();
    expect(doorBtn?.textContent).toBe('For grown-ups');
    expect(doorBtn?.textContent).not.toMatch(/\$|Premium|Buy|price/i);
    expect(doorBtn?.querySelector('a')).toBeNull();
  });

  it('is gone once a kid leaves Home', async () => {
    await show();
    await act(async () => {
      useWondralStore.setState({ view: 'deck' });
    });
    await show();
    const labels = [...document.querySelectorAll('button')].map((button) => button.textContent);
    expect(labels).not.toContain('For grown-ups');
  });
});
