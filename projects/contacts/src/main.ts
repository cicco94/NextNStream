import { initFederation } from '@angular-architects/native-federation';

// A remote also initialises federation (to share Angular with the shell) and registers
// its own remoteEntry.json, then starts normally so it can run alone at http://localhost:4202.
initFederation({}, {
  hostRemoteEntry: { url: './remoteEntry.json' },
})
  .then(() => import('./bootstrap'))
  .catch((err) => console.error(err));
