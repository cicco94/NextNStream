import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ScoreService, toErrorMessage } from '../score.service';

@Component({
  selector: 'sm-submit-score',
  imports: [ReactiveFormsModule],
  templateUrl: './submit-score.component.html',
  // same look as the leaderboard card
  styleUrl: '../leaderboard/leaderboard.component.css',
})
export class SubmitScoreComponent {
  private readonly scoreService = inject(ScoreService);

  readonly form = inject(FormBuilder).nonNullable.group({
    gameId: [1, [Validators.required, Validators.min(1)]],
    username: ['username', [Validators.required, Validators.pattern(/\S/)]],
    score: [0, Validators.required],
  });

  readonly saving = signal(false);
  readonly savedId = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.savedId.set(null);
    this.error.set(null);

    this.scoreService.submit(this.form.getRawValue()).subscribe({
      next: (id) => {
        this.savedId.set(id);
        this.saving.set(false);
        this.form.controls.score.reset();
      },
      error: (err) => {
        this.error.set(toErrorMessage(err));
        this.saving.set(false);
      },
    });
  }
}
