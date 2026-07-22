import { ChangeDetectionStrategy, Component, output } from '@angular/core';

/** Shown when the games feed fails to load; offers a retry. */
@Component({
  selector: 'app-error-state',
  template: `
    <div class="state" role="alert">
      <p class="state__title">Something went wrong</p>
      <p class="state__message">We couldn't load the games. Please try again.</p>
      <button class="state__retry" type="button" (click)="retry.emit()">Try again</button>
    </div>
  `,
  styleUrl: './state.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorState {
  readonly retry = output<void>();
}
