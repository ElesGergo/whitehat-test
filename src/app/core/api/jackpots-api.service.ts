import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { API_BASE_URL } from './api-config';
import { JackpotDto, JackpotMap, toJackpotMap } from '../models/jackpot';

/** Thin transport layer for the jackpot feed: fetch + map to domain model. */
@Injectable({ providedIn: 'root' })
export class JackpotsApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getJackpots(): Observable<JackpotMap> {
    return this.http
      .get<JackpotDto[]>(`${this.baseUrl}/jackpots.php`)
      .pipe(map(toJackpotMap));
  }
}
