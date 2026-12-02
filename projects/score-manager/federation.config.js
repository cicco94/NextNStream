// Native Federation config of the REMOTE ("score-manager").
// `name` is how the shell refers to it, `exposes` is what the shell can load.
const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');

module.exports = withNativeFederation({
  name: 'score-manager',

  exposes: {
    // The shell will do: loadRemoteModule('score-manager', './routes')
    './routes': './projects/score-manager/src/app/score-manager.routes.ts',
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },
  skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],
  features: {
    ignoreUnusedDeps: true,
  },
});
