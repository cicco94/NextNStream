import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Privacy policy. Google AdSense requires sites that show its ads to disclose the use of cookies by
 * Google and its partners. Review it (and adapt it) before going live: this is not legal advice.
 */
@Component({
  selector: 'nns-privacy',
  imports: [RouterLink],
  template: `
    <article>
      <h1>Privacy policy</h1>
      <p class="updated">Last updated: December 4, 2026</p>

      <h2>Who is responsible</h2>
      <p>
        NextNStream is a personal project by Andrea Ciccotta. For any question about your data, write to
        <a href="mailto:ciccottandrea@gmail.com">ciccottandrea@gmail.com</a> or see <a routerLink="/contacts">Contacts</a>.
      </p>

      <h2>Advertising and cookies</h2>
      <p>
        This site shows ads served by <strong>Google AdSense</strong>. Google and its partners use cookies and similar
        technologies to show ads, limit how often you see them, measure their performance and, only with your consent,
        personalise them based on your visits to this and other websites.
      </p>
      <p>
        Visitors in the European Economic Area, the UK and Switzerland are asked for consent through Google's consent
        message the first time they visit. You can change your choice at any time from that message, and manage or turn
        off personalised ads in <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google's Ad Settings</a>.
      </p>
      <p>
        More information:
        <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">
          how Google uses information from sites that use its services</a>.
      </p>

      <h2>Data you send</h2>
      <p>
        Score Manager stores the scores you submit (game ID, username and score) to build the leaderboards.
        Do not use your real name as a username if you don't want it to be public.
      </p>

      <h2>Hosting and logs</h2>
      <p>
        The site runs on Google Cloud (Firebase Hosting and Cloud Run), which keep technical logs (such as IP address and
        time of the request) for security and to keep the service running.
      </p>

      <h2>Payments</h2>
      <p>
        "Buy me a coffee" payments happen entirely on PayPal, Revolut or through your bank: NextNStream never sees or stores your
        payment details.
      </p>
    </article>
  `,
  styles: `
    article { max-width: 760px; line-height: 1.6; }
    h1 { margin-top: 0; }
    h2 { margin: 24px 0 6px; font-size: 18px; }
    .updated { color: var(--nns-muted); font-size: 14px; }
    a { color: var(--nns-primary); }
  `,
})
export class PrivacyComponent {}
