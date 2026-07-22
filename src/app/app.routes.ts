import { Routes } from '@angular/router';

import { DEFAULT_CATEGORY_ID } from './core/models/category';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: DEFAULT_CATEGORY_ID },
  {
    path: ':categoryId',
    loadComponent: () =>
      import('./features/lobby/lobby-page/lobby-page').then((m) => m.LobbyPage),
  },
  { path: '**', redirectTo: DEFAULT_CATEGORY_ID },
];
