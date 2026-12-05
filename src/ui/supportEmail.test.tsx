/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../app/App';
import { useWondralStore, type AppView } from '../app/store';
import { SUPPORT_EMAIL } from '../core/receipt';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const OLD_EMAIL = ['support', 'wondral.app'].join('@');
const PAGES: AppView[] = ['privacy', 'terms', 'consent'];

describe('public support email on legal and consent pages', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  afterEach(async () => {
    await act(async () => {
      reactRoot?.unmount();
    });
    reactRoot = null;
    host?.remove();
    host = null;
    useWondralStore.setState(snapshot, true);
  });

  it.each(PAGES)('uses the public contact on /%s and never the old address', async (view) => {
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as typeof HTMLCanvasElement.prototype.getContext;
    useWondralStore.setState({
      ...snapshot,
      view,
      parentGateAt: Date.now(),
      askOpen: false,
      checkoutNotice: null,
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    reactRoot = createRoot(host);
    await act(async () => {
      reactRoot!.render(<App />);
    });

    expect(SUPPORT_EMAIL).toBe('support@thompsoneducationapps.com');
    const text = document.body.textContent ?? '';
    expect(text).toContain(SUPPORT_EMAIL);
    expect(text).not.toContain(OLD_EMAIL);
    const mails = [...document.querySelectorAll(`a[href="mailto:${SUPPORT_EMAIL}"]`)];
    expect(mails.length).toBeGreaterThan(0);
    for (const mail of mails) {
      expect(mail.textContent).toBe(SUPPORT_EMAIL);
    }
    expect(document.querySelector(`a[href="mailto:${OLD_EMAIL}"]`)).toBeNull();
  });
});
