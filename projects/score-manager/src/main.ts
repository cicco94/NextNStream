import { initFederation } from '@angular-architects/native-federation';

// A remote also initialises federation (to share Angular with the shell),
// then starts normally so it can be developed on its own at http://localhost:4201.
initFederation()
  .catch((err) => console.error(err))
  .then(() => import('./bootstrap'))
  .catch((err) => console.error(err));
