import { Component, DOCUMENT, afterNextRender, inject } from '@angular/core';
import { ADSENSE_CONFIG } from './adsense.config';

const SCRIPT_ID = 'adsense-script';

/** Google's queue: each object pushed asks AdSense to fill one <ins class="adsbygoogle"> */
type AdsByGoogle = object[];

/**
 * One discreet Google AdSense banner at the bottom of every page, above the bottom bar.
 * It scrolls with the page (never fixed or floating) and has a fixed size per screen width,
 * so it never covers content or makes the page jump: 320×50 on phones, 468×60 on tablets, 728×90 on PCs.
 * Renders nothing until both the publisher ID and the ad unit ID are set in ADSENSE_CONFIG.
 */
@Component({
  selector: 'nns-ad-slot',
  template: `
    @if (enabled) {
      <aside class="ad" aria-label="Advertisement">
        <span class="ad-label">Advertisement</span>
        <ins class="adsbygoogle nns-ad" [attr.data-ad-client]="config.client" [attr.data-ad-slot]="config.slot"></ins>
      </aside>
    }
  `,
  styles: `
    .ad {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-top: 32px;
      padding-top: 12px;
      border-top: 1px solid var(--nns-border);
    }
    .ad-label {
      margin-bottom: 4px;
      font-size: 10px;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: var(--nns-muted);
    }
    /* "Exact size per screen width" AdSense unit: sizes set here, no data-ad-format */
    .nns-ad { display: inline-block; width: 320px; height: 50px; }
    @media (min-width: 500px) { .nns-ad { width: 468px; height: 60px; } }
    @media (min-width: 1000px) { .nns-ad { width: 728px; height: 90px; } }
  `,
})
export class AdSlotComponent {
  protected readonly config = inject(ADSENSE_CONFIG);
  protected readonly enabled = this.config.client !== '' && this.config.slot !== '';

  constructor() {
    if (!this.enabled) {
      return;
    }
    const document = inject(DOCUMENT);
    afterNextRender(() => {
      loadAdSenseScript(document, this.config.client);
      try {
        // Ask AdSense to fill the <ins> above (one ad per page load: AdSense forbids refreshing ads)
        const w = document.defaultView as unknown as { adsbygoogle?: AdsByGoogle };
        (w.adsbygoogle = w.adsbygoogle || []).push({});
      } catch {
        // Ad blockers or a missing script must never break the page
      }
    });
  }
}

/** Adds Google's AdSense script once (it also shows Google's consent message to EU visitors, if enabled in AdSense). */
export function loadAdSenseScript(document: Document, client: string): void {
  // index.html already includes it (needed by Google to verify the site): never add it twice
  if (document.getElementById(SCRIPT_ID) || document.querySelector('script[src*="adsbygoogle.js"]')) {
    return;
  }
  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
  document.head.appendChild(script);
}
