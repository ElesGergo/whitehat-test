# Casino Lobby — Front End Developer Test

A responsive casino lobby built with **Angular 22** (standalone components, signals, zoneless
change detection). Games come from the provided games feed; jackpot values refresh every 3 seconds
through a transport-agnostic abstraction that can later be backed by WebSockets or Server-Sent
Events.

## Running

Requires Node 24 (an `.nvmrc` is included — `nvm use`).

```bash
npm install
npm start        # dev server on http://localhost:4200
npm test         # unit + component tests (Vitest)
npm run build    # production build
```

## Architecture

The code is split into three layers with strict one-way dependencies:
presentation → business logic → API communication.

```
src/app/
├── core/                          # framework-agnostic domain + data access
│   ├── models/
│   │   ├── game.ts                # feed DTO → domain mapping, feed category tags
│   │   ├── jackpot.ts             # JackpotMap (game id → amount)
│   │   └── category.ts            # lobby categories + pure gamesForCategory() selector
│   ├── api/
│   │   ├── api-config.ts          # API_BASE_URL injection token
│   │   ├── games-api.service.ts   # HTTP only: fetch + map to domain
│   │   └── jackpots-api.service.ts
│   └── jackpots/
│       ├── jackpot-feed.ts        # abstract JackpotFeed (the push/poll seam)
│       └── polling-jackpot-feed.ts# 3 s HTTP polling implementation
└── features/lobby/
    ├── lobby-page/                # smart container: routing ⇄ store ⇄ view states
    ├── state/lobby-store.ts       # signal store: games, status, selected category, jackpots
    └── components/                # presentational only — inputs/outputs, no injected services
        ├── category-nav/          # router-linked tabs (desktop), disclosure menu (mobile)
        ├── game-grid/             # responsive CSS grid
        ├── game-card/             # artwork, ribbon, jackpot badge, hover/focus overlay
        ├── game-grid-skeleton/    # loading state
        └── feedback/              # empty + error (with retry) states
```

Key decisions:

- **`LobbyStore` (signals)** holds all feature state; components below the page are pure
  presentation, so they are trivially reusable and testable. The store is provided by the page
  component, so polling runs only while the lobby is on screen. At this scale a signal store beats
  NgRx on simplicity while keeping the same testability.
- **Category = route param** (`/slots`, `/jackpots`, …): categories are deep-linkable, shareable
  and the browser back button works. Unknown slugs redirect to the default category.
- **Pure functions for business rules** (`gamesForCategory`): the category mapping is data-driven
  and unit-tested without any framework machinery.
- **Design tokens**: all colours/spacing/radii are CSS custom properties in `styles.css` — the
  multi-brand story is "override the token block per brand", components never change.
- **Performance**: zoneless change detection + `OnPush` everywhere, `@for` keyed by game id (only
  changed cards re-render on jackpot ticks), `NgOptimizedImage` with lazy loading for the 300+
  game images, lazy-loaded lobby route.
- **Accessibility**: nav is a `<nav>` with `aria-current="page"`; the hover overlay also appears
  on `:focus-within` so keyboard users reach the Play button; loading state announces via
  `role="status"`, errors via `role="alert"`; visible focus outlines; `prefers-reduced-motion`
  respected.

## Polling today → push tomorrow

Requirement 4 is implemented as a seam, not a feature:

```
LobbyStore ──depends on──▶ abstract JackpotFeed { jackpots$: Observable<JackpotMap> }
                                    ▲
                     PollingJackpotFeed (today: timer + HTTP every 3 s)
                     WebSocketJackpotFeed / SseJackpotFeed (tomorrow)
```

`PollingJackpotFeed` uses `exhaustMap` (a slow response skips ticks instead of stacking
requests), swallows failed polls (consumers keep the last known values — jackpots degrade
gracefully, they never disappear), and `shareReplay({ refCount: true })` (one polling loop shared
by all subscribers, stops when the lobby leaves the screen).

To go push-based, implement the same contract over `webSocket()` (rxjs) or `EventSource`,
mapping server messages to `JackpotMap` emissions — plus the same replay/retry semantics
(e.g. `retry({ delay })` for reconnection) — and change **one line** in `app.config.ts`:

```ts
{ provide: JackpotFeed, useClass: WebSocketJackpotFeed }
```

No consumer — store, components, tests — changes.

## Assumptions

- **Nav ↔ feed mapping**: the design's nav doesn't map 1:1 to the feed's category tags:
  - *Jackpots* is derived: games currently present in the jackpot feed.
  - *Other* groups `ball`, `virtual` and `fun` (per requirements).
  - *Table* maps to the feed's `classic` tag (closest match; nothing else claims it).
  - *Live* has no source data in the feed and renders the empty state.
- **Ribbons**: single ribbon slot per the design; when a game is both `new` and `top`, *New* wins
  (the more time-sensitive signal).
- **Jackpot amounts** are whole GBP (magnitudes match the design's £627k figure), displayed
  without decimals since the feed provides integers.
- **Play button** logs the intent; game launch is outside the exercise's scope.

## Trade-offs

- **No NgRx/component-store dependency** — signals cover this feature's needs; a larger platform
  could lift `LobbyStore` into whatever state layer it standardises on, the presentational
  components wouldn't notice.
- **No virtual scrolling** — the heaviest category renders ~170 lightweight cards with lazy
  images, which is fine in practice; see improvements.
- **Jackpot "freshness" is best-effort** — a failed poll keeps stale values on screen rather than
  flashing errors at the user; for real money displays a staleness indicator might be required.
- **Plain CSS with custom properties** instead of SCSS — tokens do the theming work; SCSS adds a
  compile step without adding value at this size.

## Future improvements

- WebSocket/SSE `JackpotFeed` implementation (the seam is ready) with reconnection/backoff.
- Virtual scrolling (CDK) or paging for very large categories.
- i18n + a `Money` type with currency from the feed instead of assumed GBP.
- Search within the lobby; per-category counts in the nav.
- E2E smoke tests (Playwright) covering category navigation and the error/retry path.
- Skeleton count matched to viewport; image `srcset` served by an image CDN.
