/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../app/App';
import { useWondralStore } from '../app/store';
import { SUPPORT_EMAIL } from '../core/receipt';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('support page', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(async () => {
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as typeof HTMLCanvasElement.prototype.getContext;
    useWondralStore.setState({
      ...snapshot,
      view: 'support',
      parentGateAt: null,
      askOpen: false,
      checkoutNotice: null,
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    reactRoot = createRoot(host);
    await act(async () => {
      reactRoot!.render(<App />);
    });
  });

  afterEach(async () => {
    await act(async () => {
      reactRoot?.unmount();
    });
    reactRoot = null;
    host?.remove();
    host = null;
    useWondralStore.setState(snapshot, true);
  });

  it('renders the contact email and links to privacy and terms', () => {
    const email = 'support@thompsoneducationapps.com';
    expect(SUPPORT_EMAIL).toBe(email);
    expect(document.body.textContent).toContain('Need help?');
    expect(document.body.textContent).toContain(email);
    expect(document.body.textContent).toContain('1–2 business days');
    expect(document.body.textContent).toContain('WW-XXXX-XXXX');
    const mail = document.querySelector(`a[href="mailto:${email}"]`);
    expect(mail).toBeTruthy();
    expect(mail?.textContent).toBe(email);
    expect(document.querySelector('a[href="/privacy"]')).toBeTruthy();
    expect(document.querySelector('a[href="/terms"]')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/gmail\.com/i);
  });
});
