// Native Federation config of the HOST (the "shell").
// The shell does not expose anything: it only consumes remotes listed in
// public/federation.manifest.json and shares Angular/rxjs with them.
const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');

module.exports = withNativeFederation({
  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },
  skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],
  features: {
    // Only share the packages that are really imported by the code.
    ignoreUnusedDeps: true,
  },
});
