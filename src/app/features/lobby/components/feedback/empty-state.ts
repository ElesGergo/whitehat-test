import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Shown when the selected category has no games. */
@Component({
  selector: 'app-empty-state',
  template: `
    <div class="state">
      <p class="state__title">Nothing here yet</p>
      <p class="state__message">
        There are currently no games in {{ categoryLabel() }}. Check back soon!
      </p>
    </div>
  `,
  styleUrl: './state.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly categoryLabel = input.required<string>();
}
