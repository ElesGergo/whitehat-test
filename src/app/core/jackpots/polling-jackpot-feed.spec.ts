import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Subscription } from 'rxjs';

import { JACKPOT_POLL_INTERVAL, PollingJackpotFeed } from './polling-jackpot-feed';
import { JackpotMap } from '../models/jackpot';

const JACKPOTS_URL = 'https://front-end-test.eu.stg.whg.tech/jackpots.php';
const INTERVAL = 3000;

describe('PollingJackpotFeed', () => {
  let feed: PollingJackpotFeed;
  let http: HttpTestingController;
  let emitted: JackpotMap[];
  let subscription: Subscription;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        PollingJackpotFeed,
        { provide: JACKPOT_POLL_INTERVAL, useValue: INTERVAL },
      ],
    });
    feed = TestBed.inject(PollingJackpotFeed);
    http = TestBed.inject(HttpTestingController);
    emitted = [];
    subscription = feed.jackpots$.subscribe((jackpots) => emitted.push(jackpots));
    vi.advanceTimersByTime(0); // release timer(0, …)'s initial tick
  });

  afterEach(() => {
    subscription.unsubscribe();
    http.verify();
    vi.useRealTimers();
  });

  it('fetches immediately and emits jackpots keyed by game id', () => {
    http.expectOne(JACKPOTS_URL).flush([{ game: 'A', amount: 100 }, { game: 'B', amount: 200 }]);

    expect(emitted).toHaveLength(1);
    expect(emitted[0].get('A')).toBe(100);
    expect(emitted[0].get('B')).toBe(200);
  });

  it('polls again on every interval', () => {
    http.expectOne(JACKPOTS_URL).flush([{ game: 'A', amount: 100 }]);

    vi.advanceTimersByTime(INTERVAL);
    http.expectOne(JACKPOTS_URL).flush([{ game: 'A', amount: 150 }]);

    expect(emitted).toHaveLength(2);
    expect(emitted[1].get('A')).toBe(150);
  });

  it('skips a tick while the previous request is still in flight', () => {
    // First request left unanswered; the next tick must not start another.
    vi.advanceTimersByTime(INTERVAL);

    http.expectOne(JACKPOTS_URL).flush([{ game: 'A', amount: 100 }]);
    expect(emitted).toHaveLength(1);
  });

  it('keeps polling after a failed request without breaking the stream', () => {
    http.expectOne(JACKPOTS_URL).flush([{ game: 'A', amount: 100 }]);

    vi.advanceTimersByTime(INTERVAL);
    http.expectOne(JACKPOTS_URL).flush('boom', { status: 500, statusText: 'Server Error' });

    // No new emission — consumers keep showing the last known values.
    expect(emitted).toHaveLength(1);

    vi.advanceTimersByTime(INTERVAL);
    http.expectOne(JACKPOTS_URL).flush([{ game: 'A', amount: 175 }]);

    expect(emitted).toHaveLength(2);
    expect(emitted[1].get('A')).toBe(175);
  });

  it('replays the latest values to late subscribers without an extra request', () => {
    http.expectOne(JACKPOTS_URL).flush([{ game: 'A', amount: 100 }]);

    const late: JackpotMap[] = [];
    const lateSubscription = feed.jackpots$.subscribe((jackpots) => late.push(jackpots));

    expect(late).toHaveLength(1);
    expect(late[0].get('A')).toBe(100);
    http.expectNone(JACKPOTS_URL);
    lateSubscription.unsubscribe();
  });

  it('stops polling when the last subscriber unsubscribes', () => {
    http.expectOne(JACKPOTS_URL).flush([]);

    subscription.unsubscribe();
    vi.advanceTimersByTime(INTERVAL * 5);

    http.expectNone(JACKPOTS_URL);
  });
});
