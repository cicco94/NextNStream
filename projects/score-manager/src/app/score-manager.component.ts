import { Component } from '@angular/core';
import { LeaderboardComponent } from './leaderboard/leaderboard.component';
import { SubmitScoreComponent } from './submit-score/submit-score.component';
import { SCORE_API_BASE_URL } from './score.service';
import { warmUpBackend } from './warm-up';

/** Main page of the score-manager product. */
@Component({
  selector: 'sm-score-manager',
  imports: [LeaderboardComponent, SubmitScoreComponent],
  template: `
    <h1>🏆 Score Manager</h1>
    <div class="grid">
      <sm-leaderboard />
      <sm-submit-score />
    </div>
  `,
  styles: `
    h1 { margin-top: 0; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
      gap: 16px;
      align-items: start;
    }
  `,
})
export class ScoreManagerComponent {
  constructor() {
    // HACK: wake up the backend and its database when the product is opened
    warmUpBackend(SCORE_API_BASE_URL);
  }
}
