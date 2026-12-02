import { Component } from '@angular/core';
import { LeaderboardComponent } from './leaderboard/leaderboard.component';
import { SubmitScoreComponent } from './submit-score/submit-score.component';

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
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 16px;
      align-items: start;
    }
  `,
})
export class ScoreManagerComponent {}
