import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { HomeComponent } from './pages/home/home.component';
import { RemoteUnavailableComponent } from './pages/remote-unavailable/remote-unavailable.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'NextNStream' },
  {
    path: 'score-manager',
    title: 'Score Manager · NextNStream',
    // Like a classic lazy route (loadChildren: () => import('...')),
    // but the code is downloaded at runtime from another app (http://localhost:4201).
    loadChildren: () =>
      loadRemoteModule('score-manager', './routes')
        .then((m) => m.SCORE_MANAGER_ROUTES)
        .catch((err) => {
          console.error('score-manager could not be loaded', err);
          return [{ path: '**', component: RemoteUnavailableComponent, data: { remote: 'score-manager' } }];
        }),
  },
  { path: '**', redirectTo: '' },
];
