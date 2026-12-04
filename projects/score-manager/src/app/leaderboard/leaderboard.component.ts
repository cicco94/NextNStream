import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Score } from '../score.model';
import { ScoreService, toErrorMessage } from '../score.service';

@Component({
  selector: 'sm-leaderboard',
  imports: [ReactiveFormsModule],
  templateUrl: './leaderboard.component.html',
  styleUrl: './leaderboard.component.css',
})
export class LeaderboardComponent {
  private readonly scoreService = inject(ScoreService);

  readonly form = inject(FormBuilder).nonNullable.group({
    gameId: [1, [Validators.required, Validators.min(1)]],
    username: ['username', Validators.required],
  });

  readonly scores = signal<Score[] | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  /** Username used for the last search, to highlight the player's row. */
  readonly player = signal('');

  search(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { gameId, username } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);

    this.scoreService.getLeaderboard(gameId, username).subscribe({
      next: (scores) => {
        this.scores.set(scores);
        this.player.set(username);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(toErrorMessage(err));
        this.loading.set(false);
      },
    });
  }
}
