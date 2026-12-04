import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'nns-footer',
  imports: [RouterLink],
  template: `<footer>© {{ year }} NextNStream · <a routerLink="/privacy">Privacy</a></footer>`,
  styles: `
    footer {
      padding: 8px 24px;
      font-size: 12px;
      color: var(--nns-muted);
      border-top: 1px solid var(--nns-border);
      background: var(--nns-surface);
    }
    a { color: inherit; }
  `,
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
