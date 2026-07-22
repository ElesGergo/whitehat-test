import { Game } from './game';

/**
 * Categories shown in the lobby navigation (order matches the design).
 *
 * The nav does not map 1:1 onto the games feed, so each lobby category
 * declares where its games come from:
 *
 * - `feed`     – games tagged with any of the given feed tags. `Other`
 *                groups `ball`, `virtual` and `fun` per the requirements;
 *                `Table` is assumed to map to the feed's `classic` tag and
 *                `Live` has no source data in the feed (documented
 *                assumptions — see README).
 * - `jackpots` – games currently present in the jackpot feed.
 */
export const LOBBY_CATEGORIES = [
  { id: 'top', label: 'Top Games', source: { kind: 'feed', tags: ['top'] } },
  { id: 'new', label: 'New Games', source: { kind: 'feed', tags: ['new'] } },
  { id: 'slots', label: 'Slots', source: { kind: 'feed', tags: ['slots'] } },
  { id: 'jackpots', label: 'Jackpots', source: { kind: 'jackpots' } },
  { id: 'live', label: 'Live', source: { kind: 'feed', tags: [] } },
  { id: 'blackjack', label: 'Blackjack', source: { kind: 'feed', tags: ['blackjack'] } },
  { id: 'roulette', label: 'Roulette', source: { kind: 'feed', tags: ['roulette'] } },
  { id: 'table', label: 'Table', source: { kind: 'feed', tags: ['classic'] } },
  { id: 'poker', label: 'Poker', source: { kind: 'feed', tags: ['poker'] } },
  { id: 'other', label: 'Other', source: { kind: 'feed', tags: ['ball', 'virtual', 'fun'] } },
] as const satisfies readonly LobbyCategory[];

export type LobbyCategoryId = (typeof LOBBY_CATEGORIES)[number]['id'];

export const DEFAULT_CATEGORY_ID: LobbyCategoryId = 'top';

export interface LobbyCategory {
  id: string;
  label: string;
  source: CategorySource;
}

export type CategorySource =
  | { kind: 'feed'; tags: readonly string[] }
  | { kind: 'jackpots' };

export function isLobbyCategoryId(value: string): value is LobbyCategoryId {
  return LOBBY_CATEGORIES.some((category) => category.id === value);
}

/**
 * Pure selector for the games belonging to a lobby category.
 * Feed order is preserved; a game tagged with several matching tags
 * appears only once.
 */
export function gamesForCategory(
  games: readonly Game[],
  categoryId: LobbyCategoryId,
  jackpotGameIds: ReadonlySet<string>,
): Game[] {
  const { source } = LOBBY_CATEGORIES.find((category) => category.id === categoryId)!;

  switch (source.kind) {
    case 'jackpots':
      return games.filter((game) => jackpotGameIds.has(game.id));
    case 'feed':
      return games.filter((game) => source.tags.some((tag) => game.categories.has(tag)));
  }
}
