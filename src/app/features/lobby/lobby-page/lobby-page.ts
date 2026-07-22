import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Router } from '@angular/router';

import {
  DEFAULT_CATEGORY_ID,
  isLobbyCategoryId,
} from '../../../core/models/category';
import { Game } from '../../../core/models/game';
import { CategoryNav } from '../components/category-nav/category-nav';
import { EmptyState } from '../components/feedback/empty-state';
import { ErrorState } from '../components/feedback/error-state';
import { GameGrid } from '../components/game-grid/game-grid';
import { GameGridSkeleton } from '../components/game-grid-skeleton/game-grid-skeleton';
import { LobbyStore } from '../state/lobby-store';

/**
 * Smart container for the lobby: owns the store, syncs the selected
 * category with the `:categoryId` route param and switches between the
 * loading / error / empty / loaded views. All rendering below this
 * component is done by presentational components.
 */
@Component({
  selector: 'app-lobby-page',
  imports: [CategoryNav, EmptyState, ErrorState, GameGrid, GameGridSkeleton],
  providers: [LobbyStore],
  templateUrl: './lobby-page.html',
  styleUrl: './lobby-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LobbyPage {
  protected readonly store = inject(LobbyStore);
  private readonly router = inject(Router);

  /** Bound from the `:categoryId` route param (withComponentInputBinding). */
  readonly categoryId = input.required<string>();

  protected readonly selectedLabel = computed(
    () =>
      this.store.categories.find((category) => category.id === this.store.selectedCategoryId())!
        .label,
  );

  constructor() {
    effect(() => {
      const id = this.categoryId();
      if (isLobbyCategoryId(id)) {
        this.store.selectCategory(id);
      } else {
        // Unknown slug in the URL — fall back to the default category.
        void this.router.navigate(['/', DEFAULT_CATEGORY_ID], { replaceUrl: true });
      }
    });
  }

  protected onPlay(game: Game): void {
    // Launching a game is outside the scope of this exercise; this is where
    // the platform's game-launch flow would be triggered.
    console.info(`Play requested: ${game.name} (${game.id})`);
  }
}
