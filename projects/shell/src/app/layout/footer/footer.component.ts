import { Component } from '@angular/core';

@Component({
  selector: 'nns-footer',
  template: `<footer>© {{ year }} NextNStream</footer>`,
  styles: `
    footer {
      padding: 8px 24px;
      font-size: 12px;
      color: var(--nns-muted);
      border-top: 1px solid var(--nns-border);
      background: var(--nns-surface);
    }
  `,
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
