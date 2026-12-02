import { Routes } from '@angular/router';
import { NativeFederationResult } from '@angular-architects/native-federation';
import { HomeComponent } from './pages/home/home.component';
import { RemoteUnavailableComponent } from './pages/remote-unavailable/remote-unavailable.component';

/**
 * Lazy-loads the routes exposed by a micro-frontend. Like a classic lazy route
 * (loadChildren: () => import('...')), but the code is downloaded at runtime from another app.
 * If the micro-frontend can't be loaded, a "not available" page is shown inside the layout.
 */
function remoteRoutes(nf: NativeFederationResult, remote: string, exportName: string): () => Promise<Routes> {
  return () =>
    nf
      .loadRemoteModule<Record<string, Routes>>(remote, './routes')
      .then((m) => m[exportName])
      .catch((err) => {
        console.error(`${remote} could not be loaded`, err);
        return [{ path: '**', component: RemoteUnavailableComponent, data: { remote } }];
      });
}

/**
 * Routes are created before Angular's injector exists, so they receive the
 * Native Federation runtime (nf) as a parameter.
 * To add a micro-frontend: add a route here, an entry in menu.ts and in public/federation.manifest.json.
 */
export const routes = (nf: NativeFederationResult): Routes => [
  { path: '', component: HomeComponent, title: 'NextNStream' },
  {
    path: 'score-manager',
    title: 'Score Manager · NextNStream',
    loadChildren: remoteRoutes(nf, 'score-manager', 'SCORE_MANAGER_ROUTES'), // http://localhost:4201
  },
  {
    path: 'contacts',
    title: 'Contacts · NextNStream',
    loadChildren: remoteRoutes(nf, 'contacts', 'CONTACTS_ROUTES'), // http://localhost:4202
  },
  { path: '**', redirectTo: '' },
];
