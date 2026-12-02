// Native Federation (v4) config of the REMOTE ("contacts").
// `name` is how the shell refers to it, `exposes` is what the shell can load.
import { withNativeFederation, shareAll } from '@angular-architects/native-federation/config';

export default withNativeFederation({
  name: 'contacts',

  exposes: {
    // The shell does: nf.loadRemoteModule('contacts', './routes')
    './routes': './projects/contacts/src/app/contacts.routes.ts',
  },

  shared: {
    ...shareAll(
      { singleton: true, strictVersion: true, requiredVersion: 'auto' },
      {
        overrides: {
          '@angular/core': {
            singleton: true,
            strictVersion: true,
            requiredVersion: 'auto',
            includeSecondaries: { keepAll: true },
          },
        },
      },
    ),
  },

  skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],
});
