import { Injectable, InjectionToken, inject } from '@angular/core';
import { EMPTY, catchError, exhaustMap, shareReplay, timer } from 'rxjs';

import { JackpotFeed } from './jackpot-feed';
import { JackpotsApiService } from '../api/jackpots-api.service';

/** Polling cadence in milliseconds. A token so tests can shrink it. */
export const JACKPOT_POLL_INTERVAL = new InjectionToken<number>('JACKPOT_POLL_INTERVAL', {
  factory: () => 3000,
});

/**
 * {@link JackpotFeed} implemented with HTTP polling.
 *
 * - `exhaustMap` skips a tick while the previous request is still in flight
 *   (on a slow network requests never pile up).
 * - A failed poll is swallowed: the stream keeps the last known values and
 *   simply tries again on the next tick.
 * - `shareReplay({ refCount: true })` multicasts one polling loop to all
 *   subscribers, replays the latest values to late arrivals and stops
 *   polling entirely when the last subscriber leaves.
 */
@Injectable()
export class PollingJackpotFeed extends JackpotFeed {
  private readonly api = inject(JackpotsApiService);
  private readonly interval = inject(JACKPOT_POLL_INTERVAL);

  readonly jackpots$ = timer(0, this.interval).pipe(
    exhaustMap(() => this.api.getJackpots().pipe(catchError(() => EMPTY))),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
}
