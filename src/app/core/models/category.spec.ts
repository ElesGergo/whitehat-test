import { LOBBY_CATEGORIES, gamesForCategory, isLobbyCategoryId } from './category';
import { Game } from './game';

function makeGame(id: string, categories: string[]): Game {
  return { id, name: id, imageUrl: `https://img/${id}.jpg`, categories: new Set(categories) };
}

const NO_JACKPOTS: ReadonlySet<string> = new Set();

describe('gamesForCategory', () => {
  it('selects games tagged with the matching feed category', () => {
    const games = [makeGame('a', ['slots']), makeGame('b', ['poker']), makeGame('c', ['slots'])];

    expect(gamesForCategory(games, 'slots', NO_JACKPOTS)).toEqual([games[0], games[2]]);
    expect(gamesForCategory(games, 'poker', NO_JACKPOTS)).toEqual([games[1]]);
  });

  it('groups ball, virtual and fun under Other', () => {
    const games = [
      makeGame('ball', ['ball']),
      makeGame('slot', ['slots']),
      makeGame('virtual', ['virtual']),
      makeGame('fun', ['fun']),
    ];

    const other = gamesForCategory(games, 'other', NO_JACKPOTS);

    expect(other.map((game) => game.id)).toEqual(['ball', 'virtual', 'fun']);
  });

  it('lists a game only once in Other even when it has several matching tags', () => {
    const games = [makeGame('multi', ['ball', 'virtual', 'fun'])];

    expect(gamesForCategory(games, 'other', NO_JACKPOTS)).toHaveLength(1);
  });

  it('derives the Jackpots category from the jackpot feed', () => {
    const games = [makeGame('a', ['slots']), makeGame('b', ['poker']), makeGame('c', ['fun'])];

    const jackpotGames = gamesForCategory(games, 'jackpots', new Set(['a', 'c']));

    expect(jackpotGames.map((game) => game.id)).toEqual(['a', 'c']);
  });

  it('maps Table to the feed\'s "classic" tag', () => {
    const games = [makeGame('classic', ['classic']), makeGame('slot', ['slots'])];

    expect(gamesForCategory(games, 'table', NO_JACKPOTS)).toEqual([games[0]]);
  });

  it('returns no games for Live, which has no source in the feed', () => {
    const games = [makeGame('a', ['slots', 'top', 'new'])];

    expect(gamesForCategory(games, 'live', NO_JACKPOTS)).toEqual([]);
  });

  it('preserves feed order', () => {
    const games = [makeGame('z', ['slots']), makeGame('a', ['slots']), makeGame('m', ['slots'])];

    expect(gamesForCategory(games, 'slots', NO_JACKPOTS).map((game) => game.id)).toEqual([
      'z',
      'a',
      'm',
    ]);
  });
});

describe('isLobbyCategoryId', () => {
  it('accepts every nav category id', () => {
    for (const category of LOBBY_CATEGORIES) {
      expect(isLobbyCategoryId(category.id)).toBe(true);
    }
  });

  it('rejects unknown slugs', () => {
    expect(isLobbyCategoryId('definitely-not-a-category')).toBe(false);
    expect(isLobbyCategoryId('')).toBe(false);
  });
});
