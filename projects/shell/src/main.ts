import { initFederation } from '@angular-architects/native-federation';

// 1. Read the list of micro-frontends (remotes) and where they live.
// 2. Only then start Angular (bootstrap.ts), so remotes can be loaded by the router.
initFederation('federation.manifest.json')
  .catch((err) => console.error(err))
  .then(() => import('./bootstrap'))
  .catch((err) => console.error(err));
