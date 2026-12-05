import { useWondralStore } from '../app/store';
import { isEntitlementActive } from '../core/entitlement';
import { parentDoor } from '../core/parentPath';

/**
 * Parent door on Home. It only opens the existing grown-up check — never a
 * store, a price, or a buy button.
 */
export function ForGrownupsDoor() {
  const setView = useWondralStore((s) => s.setView);
  const authStatus = useWondralStore((s) => s.authStatus);
  const entitlement = useWondralStore((s) => s.entitlement);
  const entitlementLoaded = useWondralStore((s) => s.entitlementLoaded);

  return (
    <div className="ww-for-grownups">
      <button
        type="button"
        onClick={() =>
          setView(
            parentDoor({
              authStatus,
              active: isEntitlementActive(entitlement),
              entitlementLoaded,
            }),
          )
        }
      >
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
