/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const authMocks = vi.hoisted(() => ({
  signUp: vi.fn(),
  signIn: vi.fn(),
  resend: vi.fn(),
}));

vi.mock('../app/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/hooks')>();
  return { ...actual, hasSupabaseConfig: true };
});

vi.mock('../core/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/auth')>();
  return {
    ...actual,
    signUp: authMocks.signUp,
    signIn: authMocks.signIn,
    resendConfirmationEmail: authMocks.resend,
  };
});

import { AuthScreen } from './AuthScreen';
import { useWondralStore } from '../app/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('AuthScreen resend confirmation email', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    authMocks.signUp.mockReset();
    authMocks.signIn.mockReset();
    authMocks.resend.mockReset();
    useWondralStore.setState({
      ...snapshot,
      view: 'auth',
      pendingUpgrade: false,
      pendingRestore: false,
      passwordRecovery: false,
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
      reactRoot?.render(<AuthScreen />);
    });
  }

  async function typeInto(selector: string, value: string) {
    const input = document.querySelector(selector);
    if (!(input instanceof HTMLInputElement)) throw new Error(`missing ${selector}`);
    await act(async () => {
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  async function submit(label: string) {
    const button = [...document.querySelectorAll('button')].find(
      (el) => el.getAttribute('type') === 'submit' && el.textContent === label,
    );
    if (!button) throw new Error(`missing ${label}`);
    await act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  it('offers resend after sign-up without a session', async () => {
    authMocks.signUp.mockResolvedValue({ user: { id: 'u1' }, session: null });
    await show();
    await act(async () => {
      const create = [...document.querySelectorAll('button')].find((el) => el.textContent === 'Create account' && el.getAttribute('type') === 'button');
      create?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await typeInto('input[type="email"]', 'parent@example.com');
    await typeInto('input[type="password"]', 'password12');
    await submit('Create account');
    expect(document.body.textContent).toContain('check your email');
    const resend = [...document.querySelectorAll('button')].find(
      (el) => el.textContent === 'Resend confirmation email',
    );
    expect(resend).toBeTruthy();
    expect((resend as HTMLButtonElement).className).toContain('btn-block');
    expect((resend as HTMLButtonElement).className).not.toContain('btn-sm');

    authMocks.resend.mockResolvedValue(undefined);
    await act(async () => {
      resend?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(authMocks.resend).toHaveBeenCalledWith('parent@example.com');
    expect(document.body.textContent).toContain('Confirmation email resent');
  });

  it('shows resend on Email not confirmed sign-in errors', async () => {
    authMocks.signIn.mockRejectedValue(Object.assign(new Error('Email not confirmed'), { code: 'email_not_confirmed' }));
    await show();
    await typeInto('input[type="email"]', 'parent@example.com');
    await typeInto('input[type="password"]', 'password12');
    await submit('Sign in');
    expect(document.body.textContent).toContain('Email not confirmed');
    const resend = [...document.querySelectorAll('button')].find(
      (el) => el.textContent === 'Resend confirmation email',
    );
    expect(resend).toBeTruthy();
  });

  it('surfaces resend failures and clears resend state when switching modes', async () => {
    authMocks.signIn.mockRejectedValue(new Error('Email not confirmed'));
    authMocks.resend.mockRejectedValue(new Error('Rate limited'));
    await show();
    await typeInto('input[type="email"]', 'parent@example.com');
    await typeInto('input[type="password"]', 'password12');
    await submit('Sign in');
    const resend = [...document.querySelectorAll('button')].find(
      (el) => el.textContent === 'Resend confirmation email',
    );
    await act(async () => {
      resend?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(document.body.textContent).toContain('Rate limited');

    const signUpTab = [...document.querySelectorAll('button')].find(
      (el) => el.getAttribute('type') === 'button' && el.textContent === 'Create account',
    );
    await act(async () => {
      signUpTab?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(document.body.textContent).not.toContain('Rate limited');
    expect(
      [...document.querySelectorAll('button')].some((el) => el.textContent === 'Resend confirmation email'),
    ).toBe(false);
  });
});