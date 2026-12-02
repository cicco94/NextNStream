import { Routes } from '@angular/router';
import { ContactsComponent } from './contacts.component';

/**
 * PUBLIC API of this micro-frontend (see `exposes` in federation.config.mjs).
 * The shell mounts these routes under /contacts.
 */
export const CONTACTS_ROUTES: Routes = [{ path: '', component: ContactsComponent }];
