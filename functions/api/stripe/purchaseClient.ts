/**
 * The Supabase stand-in for one signed test purchase.
 * Tests point `createClient` here. There is no network client.
 */
export interface PurchaseClient {
  from: (table: string) => unknown;
}

let current: PurchaseClient | null = null;

export function setPurchaseClient(client: PurchaseClient | null): void {
  current = client;
}

export function currentPurchaseClient(): PurchaseClient {
  if (!current) throw new Error('purchase client is not running');
  return current;
}
