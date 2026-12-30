/** @vitest-environment happy-dom */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../app/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/hooks')>();
  return { ...actual, hasSupabaseConfig: true };
});

import { AuthScreen } from './AuthScreen';
import { useWondralStore } from '../app/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const auth = readFileSync(join(process.cwd(), 'src/ui/AuthScreen.tsx'), 'utf8');
const css = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');

describe('parent sign-in form unslop', () => {
  it('uses visible labels, equal mode buttons, and chevron exits', () => {
    expect(auth).toContain('ww-gate-label');
    expect(auth).toContain('Parent email');
    expect(auth).toContain('LinkRow');
    expect(auth).toContain('ww-auth-modes');
    expect(auth).toContain('ww-auth-exits');
    expect(auth).not.toContain('Sign in or create account');
    expect(auth).not.toContain('className="ww-sr"');
    expect(auth).not.toContain('size="sm"');
    expect(css).toMatch(/\.ww-auth-modes\s*\{[^}]*grid-template-columns:\s*1fr 1fr/);
    expect(css).toMatch(/\.ww-auth-modes \.btn\s*\{[^}]*min-height:\s*44px/);
    expect(css).toMatch(/@media \(max-width:\s*420px\)[\s\S]*?\.ww-auth-modes\s*\{[^}]*grid-template-columns:\s*1fr/);
    expect(css).toMatch(/\.ww-auth \.ww-input\s*\{[^}]*min-height:\s*44px/);
    expect(css).toMatch(/\.ww-input\s*\{[^}]*min-height:\s*44px/);
  });
});

describe('parent sign-in form layout', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    useWondralStore.setState({
      ...snapshot,
      view: 'auth',
      pendingUpgrade: false,
      pendingRestore: false,
      passwordRecovery: false,
      authIntent: 'sign-in',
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

  it('shows Sign in with labeled fields and full-width exits', async () => {
    await act(async () => {
      reactRoot?.render(<AuthScreen />);
    });
    expect(document.querySelector('[data-screen="auth"] h1')?.textContent).toBe('Sign in');
    const email = document.querySelector('label[for="ww-auth-email"]');
    const password = document.querySelector('label[for="ww-auth-password"]');
    expect(email?.textContent).toBe('Parent email');
    expect(email?.className).not.toContain('ww-sr');
    expect(password?.textContent).toBe('Password');
    expect(password?.className).not.toContain('ww-sr');
    const exits = [...document.querySelectorAll('.ww-auth-exits .ww-link-row')].map((el) =>
      el.querySelector('.ww-link-row__label')?.textContent?.trim(),
    );
    expect(exits).toEqual(['Forgot password?', 'Back to learning']);
    const modes = [...document.querySelectorAll('.ww-auth-modes button')];
    expect(modes.map((button) => button.textContent)).toEqual(['Sign in', 'Create account']);
    for (const button of modes) expect(button.className).not.toContain('btn-sm');
  });
});
