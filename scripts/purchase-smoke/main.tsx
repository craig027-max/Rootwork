import { createRoot } from 'react-dom/client';
import '../../src/styles/styles.css';
import '../../src/styles/quiz.css';
import { App } from '../../src/app/App';
import { useWondralStore } from '../../src/app/store';
import type { StoredReceipt } from '../../src/core/checkoutRecord';
import type { Entitlement } from '../../src/core/supabase';

/**
 * Local screen for the signed test purchase. This file is not the production
 * entry, and the production build does not include it. Bootstrap is not
 * called: with no Supabase env it would sign this page out and drop the receipt.
 */

interface SmokeSeed {
  receipt: StoredReceipt;
  entitlement: Entitlement;
}

declare global {
  interface Window {
    __SMOKE_RECEIPT__?: StoredReceipt;
  }
}

const seedEl = document.getElementById('ww-smoke-seed');
if (!seedEl?.textContent) throw new Error('missing purchase smoke seed');
const seed = JSON.parse(seedEl.textContent) as SmokeSeed;
window.__SMOKE_RECEIPT__ = seed.receipt;

const granted = seed.entitlement.granted_at;
useWondralStore.setState({
  authStatus: 'authenticated',
  authUser: { id: seed.entitlement.parent_id, email: 'parent@example.com', isAnonymous: false },
  profile: {
    id: seed.entitlement.parent_id,
    display_name: null,
    grade_level: null,
    role: 'parent',
    consent_at: granted,
    consent_method: 'stripe',
    vpc_payment_ref: seed.entitlement.stripe_payment_intent_id,
    created_at: granted,
    updated_at: seed.entitlement.updated_at,
  },
  entitlement: seed.entitlement,
  entitlementLoaded: true,
  view: 'dashboard',
  parentGateAt: null,
  checkoutNotice: 'unlocked',
  students: [],
  askOpen: false,
  pendingUpgrade: false,
  pendingRestore: false,
  purchaseLookup: null,
});

const root = document.getElementById('root');
if (!root) throw new Error('missing root');
createRoot(root).render(<App />);
