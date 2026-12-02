// Native Federation (v4) config of the HOST ("shell").
// The shell exposes nothing: it consumes the remotes listed in
// public/federation.manifest.json and shares Angular/rxjs with them.
import { withNativeFederation, shareAll } from '@angular-architects/native-federation/config';

export default withNativeFederation({
  name: 'shell',

  shared: {
    ...shareAll(
      { singleton: true, strictVersion: true, requiredVersion: 'auto' },
      {
        overrides: {
          // keep @angular/core and its secondary entry points (e.g. @angular/core/rxjs-interop) together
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
  // In v4, only the packages really imported by the code are shared (ignoreUnusedDeps is on by default).
});
