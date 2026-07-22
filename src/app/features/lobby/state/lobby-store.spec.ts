import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import { LobbyStore } from './lobby-store';
import { GamesApiService } from '../../../core/api/games-api.service';
import { JackpotFeed } from '../../../core/jackpots/jackpot-feed';
import { Game } from '../../../core/models/game';
import { JackpotMap } from '../../../core/models/jackpot';

function makeGame(id: string, categories: string[]): Game {
  return { id, name: id, imageUrl: `https://img/${id}.jpg`, categories: new Set(categories) };
}

const GAMES = [
  makeGame('top-slot', ['top', 'slots']),
  makeGame('plain-slot', ['slots']),
  makeGame('bingo', ['ball']),
];

describe('LobbyStore', () => {
  let gamesApi: { getGames: ReturnType<typeof vi.fn> };
  let jackpots$: Subject<JackpotMap>;

  function createStore(): LobbyStore {
    TestBed.configureTestingModule({
      providers: [
        LobbyStore,
        { provide: GamesApiService, useValue: gamesApi },
        { provide: JackpotFeed, useValue: { jackpots$ } },
      ],
    });
    return TestBed.inject(LobbyStore);
  }

  beforeEach(() => {
    gamesApi = { getGames: vi.fn(() => of(GAMES)) };
    jackpots$ = new Subject<JackpotMap>();
  });

  it('loads games on creation and shows the default category', () => {
    const store = createStore();

    expect(store.status()).toBe('loaded');
    expect(store.selectedCategoryId()).toBe('top');
    expect(store.visibleGames().map((game) => game.id)).toEqual(['top-slot']);
  });

  it('stays in loading state until the feed responds', () => {
    const response = new Subject<Game[]>();
    gamesApi.getGames.mockReturnValue(response);

    const store = createStore();

    expect(store.status()).toBe('loading');
    response.next(GAMES);
    expect(store.status()).toBe('loaded');
  });

  it('filters games when the selected category changes', () => {
    const store = createStore();

    store.selectCategory('other');

    expect(store.visibleGames().map((game) => game.id)).toEqual(['bingo']);
  });

  it('derives the Jackpots category from the live jackpot values', () => {
    const store = createStore();
    store.selectCategory('jackpots');

    expect(store.visibleGames()).toEqual([]);

    jackpots$.next(new Map([['plain-slot', 5000]]));

    expect(store.visibleGames().map((game) => game.id)).toEqual(['plain-slot']);
    expect(store.jackpots().get('plain-slot')).toBe(5000);
  });

  it('reports an error and recovers when retried', () => {
    gamesApi.getGames.mockReturnValue(throwError(() => new Error('network')));
    const store = createStore();

    expect(store.status()).toBe('error');

    gamesApi.getGames.mockReturnValue(of(GAMES));
    store.loadGames();

    expect(store.status()).toBe('loaded');
    expect(store.visibleGames()).toHaveLength(1);
  });
});
