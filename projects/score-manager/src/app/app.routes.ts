import { Routes } from '@angular/router';

// Standalone mode reuses exactly the routes that are exposed to the shell.
export const routes: Routes = [
  { path: '', loadChildren: () => import('./score-manager.routes').then((m) => m.SCORE_MANAGER_ROUTES) },
];
