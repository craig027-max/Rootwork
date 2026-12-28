import { useWondralStore } from '../app/store';
import { getEntitlement, isEntitlementActive } from '../core/entitlement';
import { parentDoor } from '../core/parentPath';
import { hasSupabaseConfig } from '../core/supabase';
import '../styles/report.css';

/**
 * Parent door on Home. It only opens the existing grown-up check — never a
 * store, a price, or a buy button. A signed-in parent refreshes the purchase
 * first, so a grant from another device is not shown the plan. After Checkout
 * returns, the door stays on that purchase path even if Home is showing.
 */
export function ForGrownupsDoor() {
  const setView = useWondralStore((s) => s.setView);

  async function open() {
    const store = useWondralStore.getState();
    if (
      hasSupabaseConfig &&
      store.authStatus === 'authenticated' &&
      store.authUser &&
      !store.authUser.isAnonymous
    ) {
      try {
        const ent = await getEntitlement(store.authUser.id);
        // An empty read must not hide a purchase already on this device.
        // A refunded or active row from the server still replaces it.
        if (ent || !isEntitlementActive(store.entitlement)) store.setEntitlement(ent);
      } catch {
        // Keep the row we have. A failed refresh must not invent a purchase.
      }
    }
    const next = useWondralStore.getState();
    setView(
      parentDoor({
        authStatus: next.authStatus,
        active: isEntitlementActive(next.entitlement),
        entitlementLoaded: next.entitlementLoaded,
        checkoutNotice: next.checkoutNotice,
        signedIn: Boolean(next.authUser && !next.authUser.isAnonymous),
      }),
    );
  }

  return (
    <div className="ww-for-grownups">
      <button type="button" aria-label="For grown-ups" onClick={() => void open()}>
        <span className="ww-for-grownups-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" width="18" height="18" focusable="false">
            <circle cx="10" cy="6.25" r="3.1" fill="currentColor" />
            <path
              d="M4.2 17.2c.5-3.2 2.8-5.4 5.8-5.4s5.3 2.2 5.8 5.4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </span>
        {'For grown-ups'}
      </button>
    </div>
  );
}
