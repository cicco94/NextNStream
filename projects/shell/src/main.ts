import { initFederation, NativeFederationResult } from '@angular-architects/native-federation';

// 1. Read the list of micro-frontends (remotes) and where they live, and register the shell itself.
// 2. Only then start Angular (bootstrap.ts), handing it the loader for the remotes.
initFederation('federation.manifest.json', {
  hostRemoteEntry: { url: './remoteEntry.json' },
})
  .then((nf: NativeFederationResult) => import('./bootstrap').then((m) => m.bootstrap(nf)))
  .catch((err) => console.error(err));
