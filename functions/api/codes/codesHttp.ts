import { REDEEM_HTTP_STATUS, type RedeemResult } from '../../../src/core/activationCode';

/** One JSON answer for the activation endpoints. Never cached. */
export const reply = (result: RedeemResult): Response =>
  new Response(JSON.stringify(result), {
    status: REDEEM_HTTP_STATUS[result.status],
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

/** PostgREST / Postgres codes that mean the migration has not been applied yet. */
export const NOT_INSTALLED_CODES: ReadonlySet<string> = new Set(['PGRST202', 'PGRST205', '42883', '42P01']);

/** Pause on failures; long enough to blunt guessing, short enough for a typo. */
export const FAILED_ATTEMPT_DELAY_MS = 400;
