import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Score } from './score.model';

/**
 * Base URL of the score-manager backend. '/api' is forwarded to http://localhost:8080
 * by the dev-server proxy (proxy.conf.json), which avoids CORS problems.
 */
export const SCORE_API_URL = new InjectionToken<string>('SCORE_API_URL', {
  providedIn: 'root',
  factory: () => '/api',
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
      case 502:
      case 504:
        return 'The score-manager backend is not reachable (is it running on port 8080?).';
      case 400:
        return 'Invalid input: please check the fields.';
      case 429:
        return 'Too many requests: the leaderboard can be refreshed once every 10 seconds.';
    }
  }
  return 'Unexpected error, please try again.';
}
