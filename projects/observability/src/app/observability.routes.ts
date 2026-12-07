import { Routes } from '@angular/router';
import { ObservabilityComponent } from './observability.component';

/**
 * PUBLIC API of this micro-frontend (see `exposes` in federation.config.mjs).
 * The shell mounts these routes under /observability.
 */
export const OBSERVABILITY_ROUTES: Routes = [{ path: '', component: ObservabilityComponent }];
