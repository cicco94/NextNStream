// This is what main.ts contains in a "classic" Angular app,
// plus the federation result (nf) used to load the micro-frontends.
import { bootstrapApplication } from '@angular/platform-browser';
import { NativeFederationResult } from '@angular-architects/native-federation';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

export const bootstrap = (nf: NativeFederationResult) =>
  bootstrapApplication(AppComponent, appConfig(nf)).catch((err) => console.error(err));
