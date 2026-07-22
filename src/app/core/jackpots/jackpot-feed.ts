import { Observable } from 'rxjs';

import { JackpotMap } from '../models/jackpot';

/**
 * Transport-agnostic source of live jackpot values.
 *
 * Consumers (the lobby store) depend only on this abstraction, never on how
 * the values arrive. The app currently provides {@link PollingJackpotFeed}
 * (HTTP polling every 3 s); a WebSocket or Server-Sent Events implementation
 * satisfies the same contract and is swapped in via a single DI provider
 * change in `app.config.ts` — no consumer changes required.
 */
export abstract class JackpotFeed {
  /**
   * Emits the latest complete set of jackpot values, keyed by game id.
   * Implementations must replay the most recent value to late subscribers
   * and must not error — transient transport failures should be retried
   * internally, keeping the last known values visible in the meantime.
   */
  abstract readonly jackpots$: Observable<JackpotMap>;
}
