import {
  ApplicationConfig,
  InjectionToken,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { NativeFederationResult } from '@angular-architects/native-federation';
import { routes } from './app.routes';
import { BACKEND_URL, warmUpBackend } from './warm-up';
import { SeoService } from './seo.service';

/** The Native Federation runtime, injectable anywhere in the shell (e.g. to load widgets from remotes). */
export const MODULE_LOADER = new InjectionToken<NativeFederationResult>('MODULE_LOADER');

export const appConfig = (nf: NativeFederationResult): ApplicationConfig => ({
  providers: [
    provideBrowserGlobalErrorListeners(),
    // HACK: wake up the backend and its database as soon as the app starts (does not delay the page)
    provideAppInitializer(() => {
      warmUpBackend(BACKEND_URL);
    }),
    // SEO: description, canonical and link-preview tags follow the current page
    provideAppInitializer(() => inject(SeoService).start()),
    provideZonelessChangeDetection(),
    { provide: MODULE_LOADER, useValue: nf },
    provideRouter(routes(nf), withComponentInputBinding()),
    // Provided once here: every micro-frontend loaded in the shell reuses it.
    provideHttpClient(),
  ],
});
