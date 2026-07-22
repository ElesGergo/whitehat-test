import { CurrencyPipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { Game } from '../../../../core/models/game';

export type RibbonKind = 'new' | 'top';

/**
 * A single game tile: artwork, optional jackpot value, optional New/Top
 * ribbon and a hover/focus overlay with the game name and a Play button.
 * The overlay also appears via `:focus-within`, so keyboard users reach it.
 */
@Component({
  selector: 'app-game-card',
  imports: [CurrencyPipe, NgOptimizedImage],
  templateUrl: './game-card.html',
  styleUrl: './game-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameCard {
  readonly game = input.required<Game>();
  /** Current jackpot amount for this game, or null when it has none. */
  readonly jackpot = input<number | null>(null);
  readonly play = output<Game>();

  /**
   * The design has a single ribbon slot, so when a game is tagged both
   * `new` and `top`, New wins — newness is the more time-sensitive signal.
   */
  protected readonly ribbon = computed<RibbonKind | null>(() => {
    const categories = this.game().categories;
    return categories.has('new') ? 'new' : categories.has('top') ? 'top' : null;
  });
}
