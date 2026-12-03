import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { LeaderboardComponent } from './leaderboard.component';
import { ScoreService } from '../score.service';

describe('LeaderboardComponent', () => {
  const scoreService = { getLeaderboard: vi.fn() };

  beforeEach(async () => {
    scoreService.getLeaderboard.mockReset();
    await TestBed.configureTestingModule({
      imports: [LeaderboardComponent],
      providers: [provideZonelessChangeDetection(), { provide: ScoreService, useValue: scoreService }],
    }).compileComponents();
  });

  async function searchFor(username: string) {
    const fixture = TestBed.createComponent(LeaderboardComponent);
    fixture.componentInstance.form.setValue({ gameId: 1, username });
    fixture.componentInstance.search();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the leaderboard and highlights the player', async () => {
    scoreService.getLeaderboard.mockReturnValue(
      of([
        { gameId: 1, username: 'player1', score: 100 },
        { gameId: 1, username: 'cicco94', score: 90 },
      ]),
    );

    const el = await searchFor('cicco94');

    expect(scoreService.getLeaderboard).toHaveBeenCalledWith(1, 'cicco94');
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
    expect(el.querySelector('tr.me')?.textContent).toContain('cicco94');
  });

  it('shows a message when the backend rate-limits the call', async () => {
    scoreService.getLeaderboard.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 429 })));

    const el = await searchFor('cicco94');

    expect(el.querySelector('.error')?.textContent).toContain('wait a second');
  });

  it('does not call the backend when the form is invalid', async () => {
    await searchFor('');
    expect(scoreService.getLeaderboard).not.toHaveBeenCalled();
  });
});
