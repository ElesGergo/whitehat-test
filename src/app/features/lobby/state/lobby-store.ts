import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';

import { GamesApiService } from '../../../core/api/games-api.service';
import { JackpotFeed } from '../../../core/jackpots/jackpot-feed';
import {
  DEFAULT_CATEGORY_ID,
  LOBBY_CATEGORIES,
  LobbyCategoryId,
  gamesForCategory,
} from '../../../core/models/category';
import { Game } from '../../../core/models/game';
import { EMPTY_JACKPOTS } from '../../../core/models/jackpot';

export type GamesStatus = 'loading' | 'loaded' | 'error';

interface GamesState {
  status: GamesStatus;
  games: readonly Game[];
}

/**
 * Feature state for the lobby, held in signals.
 *
 * Provided by {@link LobbyPage}, so its lifetime — including the jackpot
 * subscription that drives polling — matches the lobby being on screen.
 * Components below the page are purely presentational and receive state
 * via inputs.
 */
@Injectable()
export class LobbyStore {
  private readonly gamesApi = inject(GamesApiService);
  private readonly jackpotFeed = inject(JackpotFeed);
  private readonly destroyRef = inject(DestroyRef);

  private readonly gamesState = signal<GamesState>({ status: 'loading', games: [] });

  readonly categories = LOBBY_CATEGORIES;
  readonly selectedCategoryId = signal<LobbyCategoryId>(DEFAULT_CATEGORY_ID);

  /** Latest jackpot values; last known values are kept across failed polls. */
  readonly jackpots = toSignal(this.jackpotFeed.jackpots$, { initialValue: EMPTY_JACKPOTS });

  readonly status = computed(() => this.gamesState().status);

  private readonly jackpotGameIds = computed(
    () => new Set(this.jackpots().keys()) as ReadonlySet<string>,
  );

  /** Games of the selected category, in feed order. */
  readonly visibleGames = computed(() =>
    gamesForCategory(this.gamesState().games, this.selectedCategoryId(), this.jackpotGameIds()),
  );

  constructor() {
    this.loadGames();
  }

  /** Initial load; also used by the error state's Retry button. */
  loadGames(): void {
    this.gamesState.set({ status: 'loading', games: [] });
    this.gamesApi
      .getGames()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (games) => this.gamesState.set({ status: 'loaded', games }),
        error: () => this.gamesState.set({ status: 'error', games: [] }),
      });
  }

  selectCategory(categoryId: LobbyCategoryId): void {
    this.selectedCategoryId.set(categoryId);
  }
}
