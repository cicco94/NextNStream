import { Component, input } from '@angular/core';

/** Shown inside the layout when a micro-frontend is not reachable (e.g. not started). */
@Component({
  selector: 'nns-remote-unavailable',
  template: `
    <div class="box">
      <h2>⚠️ {{ remote() }} is not available</h2>
      <p>The shell could not load this micro-frontend. Is it running? (<code>npm run start:{{ remote() }}</code>)</p>
    </div>
  `,
  styles: `
    .box {
      padding: 20px;
      border-radius: 12px;
      background: #fff7ed;
      border: 1px solid #fed7aa;
    }
    h2 { margin-top: 0; }
  `,
})
export class RemoteUnavailableComponent {
  /** Filled from the route's `data` thanks to withComponentInputBinding(). */
  readonly remote = input('this module');
}
