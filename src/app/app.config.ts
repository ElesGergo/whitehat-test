import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { JackpotFeed } from './core/jackpots/jackpot-feed';
import { PollingJackpotFeed } from './core/jackpots/polling-jackpot-feed';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes, withComponentInputBinding()),
    // Transport for live jackpot values. Polling today; a WebSocket/SSE-backed
    // implementation only needs to replace this provider (see README).
    { provide: JackpotFeed, useClass: PollingJackpotFeed },
  ],
};
