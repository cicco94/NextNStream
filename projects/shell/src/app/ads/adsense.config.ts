import { InjectionToken } from '@angular/core';

export interface AdSenseConfig {
  /** Publisher ID, e.g. 'ca-pub-1234567890123456' (AdSense → Account → Account information) */
  client: string;
  /** Ad unit ID, e.g. '1234567890' (AdSense → Ads → By ad unit → Display ads) */
  slot: string;
}

/**
 * Google AdSense settings. The ad is shown only when BOTH are set (see "Advertising (Google AdSense)" in the README).
 * The publisher ID is also in public/ads.txt and in index.html (meta tag + script, used by Google to verify the site).
 */
export const ADSENSE: AdSenseConfig = {
  client: 'ca-pub-1395357315920851',
  // TODO: ad unit ID from AdSense → Ads → By ad unit → Display ads (the slot stays empty until it's set)
  slot: '',
};

export const ADSENSE_CONFIG = new InjectionToken<AdSenseConfig>('ADSENSE_CONFIG', {
  providedIn: 'root',
  factory: () => ADSENSE,
});
