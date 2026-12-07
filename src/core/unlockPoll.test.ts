/** @vitest-environment happy-dom */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getSession, getEntitlement, getProfile } = vi.hoisted(() => ({
  getSession: vi.fn(),
  getEntitlement: vi.fn(),
  getProfile: vi.fn(),
}));

vi.mock('./supabase', () => ({
  supabase: { auth: { getSession } },
  hasSupabaseConfig: true,
}));

vi.mock('./entitlement', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./entitlement')>();
  return { ...actual, getEntitlement };
});

vi.mock('./profile', () => ({ getProfile }));

import { noticeAfterUnlockMiss, pollEntitlementUnlock } from './checkout';
import { useWondralStore } from '../app/store';

const ACTIVE = {
  id: 'ent',
  parent_id: 'parent_1',
  tier: 'single' as const,
  seats: 1,
  status: 'active' as const,
  source: 'stripe' as const,
  stripe_customer_id: 'cus',
  stripe_payment_intent_id: 'pi',
  granted_at: '2026-12-06T00:00:00.000Z',
  expires_at: '2027-12-06T00:00:00.000Z',
  created_at: '2026-12-06T00:00:00.000Z',
  updated_at: '2026-12-06T00:00:00.000Z',
};

describe('pollEntitlementUnlock', () => {
  beforeEach(() => {
    getSession.mockReset();
    getEntitlement.mockReset();
    getProfile.mockReset();
    getProfile.mockResolvedValue(null);
    useWondralStore.setState({
      authStatus: 'signed-out',
      authUser: null,
      entitlement: null,
      entitlementLoaded: true,
      profile: null,
    });
  });

  it('waits for the parent session instead of giving up on the first miss', async () => {
    getSession
      .mockResolvedValueOnce({ data: { session: null } })
      .mockResolvedValueOnce({
        data: {
          session: {
            user: { id: 'parent_1', email: 'parent@example.com', is_anonymous: false },
          },
        },
      });
    getEntitlement.mockResolvedValue(ACTIVE);
    await expect(pollEntitlementUnlock(2, 0)).resolves.toBe(true);
    expect(getEntitlement).toHaveBeenCalledTimes(1);
    expect(getEntitlement).toHaveBeenCalledWith('parent_1');
    expect(useWondralStore.getState().authUser?.id).toBe('parent_1');
    expect(useWondralStore.getState().entitlement?.status).toBe('active');
  });

  it('uses the parent already in the store without waiting on the session', async () => {
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent_1', email: 'parent@example.com', isAnonymous: false },
    });
    getEntitlement.mockResolvedValue(ACTIVE);
    await expect(pollEntitlementUnlock(1, 0)).resolves.toBe(true);
    expect(getSession).not.toHaveBeenCalled();
  });

  it('is a miss when no parent session arrives', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    await expect(pollEntitlementUnlock(2, 0)).resolves.toBe(false);
    expect(getEntitlement).not.toHaveBeenCalled();
  });
});

describe('noticeAfterUnlockMiss', () => {
  it('keeps a signed-in parent on the pending receipt, and a signed-out one on the account', () => {
    expect(noticeAfterUnlockMiss({ authStatus: 'authenticated', signedInParent: true })).toBe('pending');
    expect(noticeAfterUnlockMiss({ authStatus: 'signed-out', signedInParent: false })).toBe(
      'needs-sign-in',
    );
    expect(noticeAfterUnlockMiss({ authStatus: 'loading', signedInParent: false })).toBe('unlocking');
  });
});
