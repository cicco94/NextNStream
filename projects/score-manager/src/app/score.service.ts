import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Score } from './score.model';

/** The score-manager backend (Cloud Run). The same URL is used in every environment. */
export const SCORE_API_BASE_URL = 'https://score-manager-791045478622.europe-west1.run.app';


/**
 * Base URL of the backend, injectable so tests (or a future environment) can replace it.
 * The backend must allow the frontend's origin in its CORS configuration
 * (score-manager.cors.allowed-origins), otherwise the browser blocks the calls.
 */
export const SCORE_API_URL = new InjectionToken<string>('SCORE_API_URL', {
  providedIn: 'root',
  factory: () => SCORE_API_BASE_URL,
});

@Injectable({ providedIn: 'root' })
export class ScoreService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(SCORE_API_URL);

  /** GET /scores → top 10 (+ the player's best as 11th entry if outside the top 10). */
  getLeaderboard(gameId: number, username: string): Observable<Score[]> {
    return this.http.get<Score[]>(`${this.baseUrl}/scores`, { params: { gameId, username } });
  }

  /** POST /scores → id of the stored document (plain text). */
  submit(score: Score): Observable<string> {
    return this.http.post(`${this.baseUrl}/scores`, score, { responseType: 'text' });
  }
}

/** Turns backend errors into messages a user can understand. */
export function toErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    switch (err.status) {
      case 0:
        // status 0 = no response: network down, backend down, or blocked by CORS
        return 'The score-manager backend is not reachable (offline, or this site is not allowed by its CORS settings).';
      case 502:
      case 503:
      case 504:
        return 'The score-manager backend is not reachable.';
      case 400:
        return 'Invalid input: please check the fields.';
      case 429:
        return 'Too many requests: the leaderboard can be refreshed once every 10 seconds.';
    }
  }
  return 'Unexpected error, please try again.';
}
