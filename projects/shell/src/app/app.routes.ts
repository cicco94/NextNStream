import { Routes } from '@angular/router';
import { NativeFederationResult } from '@angular-architects/native-federation';
import { HomeComponent } from './pages/home/home.component';
import { RemoteUnavailableComponent } from './pages/remote-unavailable/remote-unavailable.component';

/**
 * Routes are created before Angular's injector exists, so they receive the
 * Native Federation runtime (nf) as a parameter.
 */
export const routes = (nf: NativeFederationResult): Routes => [
  { path: '', component: HomeComponent, title: 'NextNStream' },
  {
    path: 'score-manager',
    title: 'Score Manager · NextNStream',
    // Like a classic lazy route (loadChildren: () => import('...')),
    // but the code is downloaded at runtime from another app (http://localhost:4201).
    loadChildren: () =>
      nf
        .loadRemoteModule<{ SCORE_MANAGER_ROUTES: Routes }>('score-manager', './routes')
        .then((m) => m.SCORE_MANAGER_ROUTES)
        .catch((err) => {
          console.error('score-manager could not be loaded', err);
          return [{ path: '**', component: RemoteUnavailableComponent, data: { remote: 'score-manager' } }];
        }),
  },
  { path: '**', redirectTo: '' },
];
