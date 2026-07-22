import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Game } from '../../../../core/models/game';
import { EMPTY_JACKPOTS, JackpotMap } from '../../../../core/models/jackpot';
import { GameCard } from '../game-card/game-card';

/** Responsive grid of game cards. Purely presentational. */
@Component({
  selector: 'app-game-grid',
  imports: [GameCard],
  templateUrl: './game-grid.html',
  styleUrl: './game-grid.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameGrid {
  readonly games = input.required<readonly Game[]>();
  readonly jackpots = input<JackpotMap>(EMPTY_JACKPOTS);
  readonly play = output<Game>();
}
