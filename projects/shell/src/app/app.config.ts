import {
  ApplicationConfig,
  InjectionToken,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { NativeFederationResult } from '@angular-architects/native-federation';
import { routes } from './app.routes';

/** The Native Federation runtime, injectable anywhere in the shell (e.g. to load widgets from remotes). */
export const MODULE_LOADER = new InjectionToken<NativeFederationResult>('MODULE_LOADER');

export const appConfig = (nf: NativeFederationResult): ApplicationConfig => ({
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    { provide: MODULE_LOADER, useValue: nf },
    provideRouter(routes(nf), withComponentInputBinding()),
    // Provided once here: every micro-frontend loaded in the shell reuses it.
    provideHttpClient(),
  ],
});
