import { Routes } from '@angular/router';

// Standalone mode reuses exactly the routes that are exposed to the shell.
export const routes: Routes = [
  { path: '', loadChildren: () => import('./observability.routes').then((m) => m.OBSERVABILITY_ROUTES) },
];
