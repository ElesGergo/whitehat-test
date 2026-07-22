/** Shape of a single item in the jackpot feed (external contract). */
export interface JackpotDto {
  /** Game id the jackpot belongs to. */
  game: string;
  /** Current jackpot value, assumed to be in whole GBP (see README). */
  amount: number;
}

/** Current jackpot values keyed by game id. */
export type JackpotMap = ReadonlyMap<string, number>;

export const EMPTY_JACKPOTS: JackpotMap = new Map();

export function toJackpotMap(dtos: JackpotDto[]): JackpotMap {
  return new Map(dtos.map(({ game, amount }) => [game, amount]));
}
