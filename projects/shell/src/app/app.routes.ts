import { Routes } from '@angular/router';
import { NativeFederationResult } from '@angular-architects/native-federation';
import { HomeComponent } from './pages/home/home.component';
import { RemoteUnavailableComponent } from './pages/remote-unavailable/remote-unavailable.component';
import { PrivacyComponent } from './pages/privacy/privacy.component';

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
  // `data.description` = meta description of the page for Google and link previews (see seo.service.ts)
  { path: '', component: HomeComponent, title: 'NextNStream · Angular micro-frontends, Spring Boot & Google Cloud' },
  {
    path: 'score-manager',
    title: 'Score Manager · NextNStream',
    data: {
      description:
        'Score Manager: real-time game leaderboards. An Angular micro-frontend calling a Java 27 / ' +
        'Spring Boot 4.2 REST API on Google Cloud Run.',
    },
    loadChildren: remoteRoutes(nf, 'score-manager', 'SCORE_MANAGER_ROUTES'), // http://localhost:4201
  },
  {
    path: 'observability',
    title: 'Observability · NextNStream',
    data: {
      description:
        'Observability of NextNStream: live Grafana dashboards with uptime checks and application metrics ' +
        '(traffic, latency, errors, database) of every product.',
    },
    loadChildren: remoteRoutes(nf, 'observability', 'OBSERVABILITY_ROUTES'), // http://localhost:4203
  },
  {
    path: 'contacts',
    title: 'Contacts · NextNStream',
    data: { description: 'Contact the author of NextNStream: email, mobile, LinkedIn and GitHub.' },
    loadChildren: remoteRoutes(nf, 'contacts', 'CONTACTS_ROUTES'), // http://localhost:4202
  },
  {
    path: 'privacy',
    component: PrivacyComponent,
    title: 'Privacy · NextNStream',
    data: { description: 'Privacy policy of NextNStream: advertising cookies (Google AdSense), data you send, hosting and payments.' },
  },
  { path: '**', redirectTo: '' },
];
