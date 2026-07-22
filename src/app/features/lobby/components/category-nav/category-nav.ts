import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LobbyCategory, LobbyCategoryId } from '../../../../core/models/category';

/**
 * Category navigation. On tablet/desktop it renders a horizontal tab bar; on
 * mobile it collapses into a disclosure menu: a bar showing the current
 * category that expands into the same list of links. One list serves both
 * layouts, so routing behaviour (deep links, back button, aria-current) is
 * identical everywhere.
 */
@Component({
  selector: 'app-category-nav',
  imports: [RouterLink],
  templateUrl: './category-nav.html',
  styleUrl: './category-nav.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryNav {
  readonly categories = input.required<readonly LobbyCategory[]>();
  readonly selectedId = input.required<LobbyCategoryId>();

  /** Mobile menu state; on desktop the list is always visible via CSS. */
  protected readonly menuOpen = signal(false);

  protected readonly selectedLabel = computed(
    () => this.categories().find((category) => category.id === this.selectedId())?.label ?? '',
  );

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
