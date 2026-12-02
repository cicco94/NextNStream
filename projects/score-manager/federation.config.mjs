// Native Federation (v4) config of the REMOTE ("score-manager").
// `name` is how the shell refers to it, `exposes` is what the shell can load.
import { withNativeFederation, shareAll } from '@angular-architects/native-federation/config';

export default withNativeFederation({
  name: 'score-manager',

  exposes: {
    // The shell does: loadRemoteModule('score-manager', './routes')
    './routes': './projects/score-manager/src/app/score-manager.routes.ts',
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
