/**
 * Category tags as they appear in the games feed.
 *
 * The feed is an external contract, so `categories` is typed as `string[]`
 * at the boundary (see {@link GameDto}) and games may carry tags we do not
 * know about yet; known tags get a named type for use in domain logic.
 */
export const FEED_CATEGORIES = [
  'top',
  'new',
  'slots',
  'classic',
  'poker',
  'roulette',
  'blackjack',
  'ball',
  'virtual',
  'fun',
] as const;

export type FeedCategory = (typeof FEED_CATEGORIES)[number];

/** Shape of a single item in the games feed (external contract). */
export interface GameDto {
  id: string;
  name: string;
  /** Protocol-relative URL, e.g. `//scontent.../NETHEWISHMASTER.jpg`. */
  image: string;
  categories: string[];
}

/** Domain model used by the lobby. */
export interface Game {
  id: string;
  name: string;
  /** Absolute https image URL. */
  imageUrl: string;
  categories: ReadonlySet<string>;
}

export function toGame(dto: GameDto): Game {
  return {
    id: dto.id,
    name: dto.name,
    imageUrl: dto.image.startsWith('//') ? `https:${dto.image}` : dto.image,
    categories: new Set(dto.categories),
  };
}
