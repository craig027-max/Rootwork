/**
 * Checkout is test mode only.
 * A live secret key must never be passed to the Stripe client.
 * This does not create a price and does not call Stripe.
 */
const TEST_SECRET_PREFIX = 'sk_test_';

export function isStripeTestSecret(key: string | undefined): key is string {
  return typeof key === 'string' && key.length > TEST_SECRET_PREFIX.length && key.startsWith(TEST_SECRET_PREFIX);
}
