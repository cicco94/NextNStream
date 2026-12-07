import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Root component for standalone mode only (the shell never loads this). */
@Component({
  selector: 'ob-root',
  imports: [RouterOutlet],
  template: `
    <div class="dev-banner">observability · standalone dev mode (open the shell on :4200 to see it in the layout)</div>
    <div class="page"><router-outlet /></div>
  `,
  styles: `
    .dev-banner { padding: 8px 16px; font-size: 12px; background: #fde68a; }
    .page { padding: 24px; }
  `,
})
export class AppComponent {}
