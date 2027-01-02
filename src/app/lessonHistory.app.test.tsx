/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ROOTS, rootId } from '../data/roots';
import { App } from './App';
import { lessonHistoryState } from './lessonHistory';
import { useWondralStore } from './store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const bio = ROOTS.find((r) => r.root === 'Bio');
if (!bio) throw new Error('missing Bio');

describe('phone Back from a lesson stays in the app', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    window.history.replaceState(null, '', '/');
    useWondralStore.setState({
      authStatus: 'signed-out',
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
    window.history.replaceState(null, '', '/');
    useWondralStore.setState({
      authStatus: snapshot.authStatus,
      entitlement: snapshot.entitlement,
      entitlementLoaded: snapshot.entitlementLoaded,
      currentRootId: snapshot.currentRootId,
      view: snapshot.view,
    });
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
    });
  }

  it('puts Bio on history and returns Home on Back', async () => {
    await show();
    await act(async () => {
      useWondralStore.getState().openRoot(rootId(bio));
    });
    expect(useWondralStore.getState().view).toBe('deck');
    expect(history.state).toEqual(lessonHistoryState('deck'));
    expect(location.pathname).toBe('/');

    await act(async () => {
      window.history.replaceState(null, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(useWondralStore.getState().view).toBe('home');
    expect(useWondralStore.getState().currentRootId).toBeNull();
    expect(document.querySelector('.ww-home')).not.toBeNull();
  });

  it('still sends Back from a legal page to Home', async () => {
    await show();
    await act(async () => {
      useWondralStore.getState().setView('privacy');
    });
    expect(location.pathname).toBe('/privacy');

    await act(async () => {
      window.history.replaceState(null, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(useWondralStore.getState().view).toBe('home');
  });
});
