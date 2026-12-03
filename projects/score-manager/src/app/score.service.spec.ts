import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SCORE_API_BASE_URL, ScoreService, toErrorMessage } from './score.service';

describe('ScoreService', () => {
  let service: ScoreService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ScoreService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GETs the leaderboard with gameId and username', () => {
    let result: unknown;
    service.getLeaderboard(1, 'cicco94').subscribe((r) => (result = r));

    const req = http.expectOne(`${SCORE_API_BASE_URL}/scores?gameId=1&username=cicco94`);
    expect(req.request.method).toBe('GET');
    req.flush([{ gameId: 1, username: 'cicco94', score: 90 }]);

    expect(result).toEqual([{ gameId: 1, username: 'cicco94', score: 90 }]);
  });

  it('POSTs a score and returns the id as text', () => {
    let id: string | undefined;
    service.submit({ gameId: 1, username: 'cicco94', score: 100 }).subscribe((r) => (id = r));

    const req = http.expectOne(`${SCORE_API_BASE_URL}/scores`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ gameId: 1, username: 'cicco94', score: 100 });
    req.flush('674c1f2a9b3e4d5f6a7b8c9d');

    expect(id).toBe('674c1f2a9b3e4d5f6a7b8c9d');
  });

  it('translates HTTP errors into readable messages', () => {
    expect(toErrorMessage(new HttpErrorResponse({ status: 429 }))).toContain('wait a second');
    expect(toErrorMessage(new HttpErrorResponse({ status: 400 }))).toContain('Invalid input');
    expect(toErrorMessage(new HttpErrorResponse({ status: 0 }))).toContain('not reachable');
  });
});
