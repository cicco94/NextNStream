import { Routes } from '@angular/router';
import { ScoreManagerComponent } from './score-manager.component';

/**
 * PUBLIC API of this micro-frontend (see `exposes` in federation.config.mjs).
 * The shell mounts these routes under /score-manager.
 */
export const SCORE_MANAGER_ROUTES: Routes = [
  { path: '', component: ScoreManagerComponent },
];
