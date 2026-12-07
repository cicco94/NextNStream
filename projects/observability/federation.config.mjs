// Native Federation (v4) config of the REMOTE ("observability").
// `name` is how the shell refers to it, `exposes` is what the shell can load.
import { withNativeFederation, shareAll } from '@angular-architects/native-federation/config';

export default withNativeFederation({
  name: 'observability',

  exposes: {
    // The shell does: nf.loadRemoteModule('observability', './routes')
    './routes': './projects/observability/src/app/observability.routes.ts',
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
