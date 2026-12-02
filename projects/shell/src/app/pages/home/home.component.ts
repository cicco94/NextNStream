import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'nns-home',
  imports: [RouterLink],
  template: `
    <h1>Welcome to NextNStream</h1>
    <p>Pick a product from the menu on the left.</p>
    <div class="cards">
      <a class="card" routerLink="/score-manager">
        <span class="icon">🏆</span>
        <h2>Score Manager</h2>
        <p>Leaderboards and score submission for your games.</p>
      </a>
    </div>
  `,
  styles: `
    h1 { margin-top: 0; }
    .cards { display: flex; flex-wrap: wrap; gap: 16px; }
    .card {
      width: 260px;
      padding: 20px;
      border-radius: 12px;
      background: var(--nns-surface);
      border: 1px solid var(--nns-border);
      color: inherit;
      text-decoration: none;
      transition: box-shadow 0.15s;
    }
    .card:hover { box-shadow: 0 4px 14px rgb(0 0 0 / 0.08); }
    .icon { font-size: 28px; }
    h2 { margin: 8px 0 4px; font-size: 18px; }
    p { margin: 0; color: var(--nns-muted); }
  `,
})
export class HomeComponent {}
