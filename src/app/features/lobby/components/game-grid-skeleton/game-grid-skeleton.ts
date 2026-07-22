import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Placeholder grid shown while the games feed loads. */
@Component({
  selector: 'app-game-grid-skeleton',
  templateUrl: './game-grid-skeleton.html',
  styleUrl: './game-grid-skeleton.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameGridSkeleton {
  readonly count = input(10);
  protected readonly items = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
