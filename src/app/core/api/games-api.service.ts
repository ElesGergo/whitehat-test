import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { API_BASE_URL } from './api-config';
import { Game, GameDto, toGame } from '../models/game';

/** Thin transport layer for the games feed: fetch + map to domain model. */
@Injectable({ providedIn: 'root' })
export class GamesApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getGames(): Observable<Game[]> {
    return this.http
      .get<GameDto[]>(`${this.baseUrl}/games.php`)
      .pipe(map((dtos) => dtos.map(toGame)));
  }
}
