# NextNStream

Frontend of **NextNStream**, built as Angular micro-frontends.

Two Angular 22 apps live in this one workspace and are joined together **in the browser at runtime**
by [Native Federation](https://www.npmjs.com/package/@angular-architects/native-federation):

| Project | Role | Dev URL |
|---|---|---|
| `projects/shell` | **Host**: the NextNStream layout (topbar, left menu, footer) | http://localhost:4200 |
| `projects/score-manager` | **Remote** (micro-frontend): the Score Manager product | http://localhost:4201 |

The shell shows score-manager inside its layout at `/score-manager`.
score-manager calls the Spring Boot backend from `../score-manager`, deployed on Google Cloud Run
(https://score-manager-791045478622.europe-west1.run.app).

```
┌──────────────── shell (4200) ────────────────┐
│ topbar                                       │
├──────────┬───────────────────────────────────┤
│ left     │  <router-outlet>                  │
│ menu     │   ┌── score-manager (4201) ────┐  │
│          │   │ leaderboard │ submit score │  │──► https://…run.app/scores (Cloud Run)
│          │   └────────────────────────────┘  │
├──────────┴───────────────────────────────────┤
│ footer                                       │
└──────────────────────────────────────────────┘
```

### How the data flows

![NextNStream data flow: frontend → cloud backend → database](docs/images/nextnstream-flow.png)

NextNStream is made of two halves:

- **Next**: this repository. The home and the frontend of every product, **built with Generative AI**.
  It sends data to the backend and shows the results live.
- **Stream**: the cloud backend ([score-manager](https://github.com/cicco94/score-manager)), built by hand
  with Java and Spring Boot on Google Cloud Run. It validates every request, applies rate limiting,
  records **logs and metrics**, and writes every event to the **database**.

---

## 1. First time (setup on a new PC)

Do these steps **once** per computer. The commands are for Windows PowerShell.

### 1.1 Install Node.js 24 LTS

Angular 22 needs Node **24.15+** (or 22.22.3+, or 26+). Use the latest Node 24 LTS:

```powershell
winget install OpenJS.NodeJS.LTS      # or: winget upgrade OpenJS.NodeJS.LTS
# with nvm-windows instead:  nvm install 24 ; nvm use 24
```

Close and reopen PowerShell, then check:

```powershell
node -v    # v24.15.0 or newer
npm -v     # 11.x or newer
```

### 1.2 Allow npm to run in PowerShell

PowerShell blocks scripts by default (error *"L'esecuzione di script è disabilitata"* /
*"running scripts is disabled"*). Allow local scripts for your user, once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Then close and reopen PowerShell. You can use **cmd.exe** instead of PowerShell to skip this step.

### 1.3 (Optional) Update npm

```powershell
npm install -g npm@latest
```

If you get `EEXIST ... AppData\Roaming\npm\npx.ps1`, see [Troubleshooting](#5-troubleshooting).

### 1.4 Get the code and install the dependencies

Use a **normal** PowerShell (not "Run as Administrator"):

```powershell
cd C:\Users\cicco\Projects          # or wherever you keep your projects
git clone <repository-url> nextnstream-frontend   # skip if you already have the folder
cd nextnstream-frontend
npm install
```

`npm install` reads `package.json` and downloads everything into `node_modules`. It takes 1–2 minutes.
You **don't** need a global Angular CLI: the npm scripts use the one in `node_modules`.

### 1.5 Check that everything works

```powershell
npm test      # all unit tests must pass
npm start     # starts both apps
```

Open **http://localhost:4200**. You should see the NextNStream layout. Click **Score Manager**
in the left menu to load the micro-frontend inside it.

### 1.6 Backend

Nothing to do: the frontend always uses the backend deployed on Cloud Run (https://score-manager-791045478622.europe-west1.run.app).
See [Which backend is used](#which-backend-is-used).

---

## 2. Every other time (daily work)

```powershell
cd C:\Users\cicco\Projects\nextnstream-frontend
git pull                 # get the latest changes (if you work with a remote repo)
npm install              # only needed if package.json / package-lock.json changed
npm start                # starts score-manager (4201) and shell (4200)
```

Open **http://localhost:4200**. Stop everything with **Ctrl + C** in the terminal.

Code changes reload automatically in the browser, in both apps.

### Other ways to run

| Command | What it does |
|---|---|
| `npm start` | Both apps together (the usual choice) |
| `npm run start:shell` | Only the shell on :4200 (score-manager shows "not available") |
| `npm run start:score-manager` | Only score-manager on :4201, without the layout. Handy when you work only on that product |
| `npm test` | All unit tests once (score-manager, then shell) |
| `npx ng test score-manager` | Tests of one project in **watch mode** (re-run on every save) |
| `npx ng test shell` | Same, for the shell |
| `npm run build` | Production build of both apps into `dist/` |
| `npm run serve:dist` | Serves the production build (after `npm run build`) on :4200 and :4201 |

### Which backend is used

The browser calls the backend on Cloud Run **directly**, with the **same URL in every environment**
(`npm start`, `serve:dist`, production):

```
browser (any frontend origin) ──► https://score-manager-791045478622.europe-west1.run.app/scores
```

The URL is in one place: `SCORE_API_BASE_URL` in `projects/score-manager/src/app/score.service.ts`.

Because the page (e.g. `http://localhost:4200`) and the backend are on different domains, the browser
applies **CORS**: the backend must list the frontend's origin in its configuration, otherwise you get
*"blocked by CORS policy: No 'Access-Control-Allow-Origin' header"*.

The allowed origins are set in the backend (`../score-manager`), property `score-manager.cors.allowed-origins`
(see its `docs/configuration.md`):

- default: `http://localhost:4200,http://localhost:4201` (development and `serve:dist`)
- on Cloud Run, add the production domain with the `SCORE_MANAGER_CORS_ALLOWED_ORIGINS` environment variable:

```bash
gcloud run services update score-manager --region europe-west1 \
  --update-env-vars "^;^SCORE_MANAGER_CORS_ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4201,https://www.nextnstream.com"
```

> If you serve the frontend on another port or domain, add it to that list, or the calls will be blocked.

---

## 3. Test

```powershell
npm test
```

- Unit tests use **Vitest** (Angular's default) with jsdom, so you don't need a browser.
- Test files are next to the code: `*.spec.ts`.
- Existing tests:
  - `shell/src/app/app.component.spec.ts`: layout renders, menu collapses
  - `shell/src/app/app.routes.spec.ts`: score-manager is loaded, fallback page when it's down (with a fake federation runtime)
  - `score-manager/src/app/score.service.spec.ts`: HTTP calls to `/scores`, error messages
  - `score-manager/src/app/leaderboard/leaderboard.component.spec.ts`: table, highlight, 429 message

**On GitHub (CI):** `.github/workflows/tests.yml` runs `npm ci`, `npm test` and `npm run build`
on every push and pull request (Node 24, Ubuntu). See the results in the repository's **Actions** tab.

**Manual end-to-end check:**

1. `npm start` (the backend on Cloud Run is used by default).
2. Go to http://localhost:4200/score-manager.
3. Submit a score (game 1, your username, 100): you get *"Score saved (id …)"*.
4. In Leaderboard, search game 1 + your username: your row is highlighted.
5. Search again within 10 seconds: you get the *"once every 10 seconds"* message (backend rate limit).

---

## 4. Build and deploy

```powershell
npm run build
```

Output (each folder is a static website, deployed **separately**):

- `dist/score-manager/browser`
- `dist/shell/browser`

For production:

1. Deploy score-manager somewhere, e.g. `https://score-manager.nextnstream.com`.
   Its web server must send CORS headers allowing the shell's domain.
   Also add the shell's domain to the **backend's** allowed origins ([Which backend is used](#which-backend-is-used)).
2. Put its URL in `projects/shell/public/federation.manifest.json`
   (in the deployed shell it's `federation.manifest.json` next to `index.html`):
   ```json
   { "score-manager": "https://score-manager.nextnstream.com/remoteEntry.json" }
   ```
   The shell reads this file at runtime, so you can change it **without rebuilding** the shell.
3. Deploy the shell with SPA fallback (all unknown URLs → `index.html`).
4. Nothing to configure for the API: the browser calls the backend on Cloud Run directly.

### Run the production build locally

`npm run build` only creates static files (HTML, JS, CSS) in `dist/`: something has to serve them.
`ng serve` / `npm start` can't do it, because they always compile the source code and never use `dist/`.
A plain static file server works only if it sends CORS headers for score-manager and serves
`index.html` for page URLs: the project has a small server script that does both.

```powershell
npm run build          # builds both apps into dist/
npm run serve:dist     # serves them: shell on :4200, score-manager on :4201
```

Open **http://localhost:4200**. Stop with **Ctrl + C**.

> **Stop `npm start` first.** Both use ports 4200 and 4201: if the dev servers are still running,
> `serve:dist` fails with `EADDRINUSE` (address already in use).

`serve:dist` runs `tools/serve-dist.mjs`, a small web server with no extra dependencies that
behaves like the production servers should:

- **score-manager** (:4201) is served with CORS headers, so the shell can load it
- **shell** (:4200) sends `index.html` for unknown URLs, so reloading `/score-manager` works
- the API is called directly on Cloud Run, like in development

The built shell still loads score-manager from `http://localhost:4201` (from `federation.manifest.json`),
so this works on your PC only. For a real server, see the production steps above.

If the backend is down, the pages still work but the Score Manager shows *"backend is not reachable"*.

---

## 5. Troubleshooting

| Problem | Fix |
|---|---|
| `npm : Impossibile caricare il file ...npm.ps1` / *running scripts is disabled* | `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, reopen PowerShell (or use `npm.cmd`, or cmd.exe) |
| `EBADENGINE` / *Unsupported engine* | Your Node is too old: install the latest Node 24 LTS, at least 24.15 (1.1) |
| `EEXIST ... AppData\Roaming\npm\npx.ps1` when updating npm | Old global npm left over. Run the two commands below, reopen PowerShell, retry |
| `EPERM` / access denied on `npm install -g` | Run that one command in a PowerShell opened as Administrator |
| Score Manager page says *"score-manager is not available"* | The remote isn't running: use `npm start` (both) or `npm run start:score-manager` |
| *"backend is not reachable"* | Check the Cloud Run service is up: open https://score-manager-791045478622.europe-west1.run.app/swagger-ui.html |
| *"blocked by CORS policy: No 'Access-Control-Allow-Origin' header"* on `…run.app/scores` | The page's origin (e.g. `http://localhost:4200`) is not in the backend's allowed origins, or the deployed backend doesn't have the CORS configuration yet ([Which backend is used](#which-backend-is-used)) |
| *"once every 10 seconds"* | Backend rate limit on the leaderboard. Wait 10 s |
| Port 4200/4201 already in use / `EADDRINUSE` | `npm start` or `npm run serve:dist` is still running in another terminal: close it (Ctrl + C) or end the `node` process in Task Manager |
| `serve:dist` shows *Not found* or a blank page | Run `npm run build` first: `dist/shell/browser` and `dist/score-manager/browser` must exist |
| Strange build errors after switching Node version or pulling | Delete `node_modules`, `package-lock.json` and `.angular`, then `npm install` |
| Old federation files are used after an upgrade | Also delete `node_modules/.cache/native-federation` (the federation build cache) |

Removing the leftover global npm (for the `EEXIST` error):

```powershell
Remove-Item "$env:APPDATA\npm\npm", "$env:APPDATA\npm\npm.cmd", "$env:APPDATA\npm\npm.ps1", "$env:APPDATA\npm\npx", "$env:APPDATA\npm\npx.cmd", "$env:APPDATA\npm\npx.ps1" -Force -ErrorAction SilentlyContinue
Remove-Item "$env:APPDATA\npm\node_modules\npm" -Recurse -Force -ErrorAction SilentlyContinue
```

Clean reinstall of the project:

```powershell
Remove-Item -Recurse -Force node_modules, package-lock.json, .angular, dist -ErrorAction SilentlyContinue
npm install
```

---

## 6. How it works (if you know classic Angular)

| Classic Angular | Here |
|---|---|
| `main.ts` calls `bootstrapApplication` | `main.ts` calls `initFederation()` first, then calls `bootstrap(nf)` in `bootstrap.ts` (which has the classic code) |
| Lazy route: `loadChildren: () => import('./x.routes')` | `loadChildren: () => nf.loadRemoteModule('score-manager', './routes')`: the code comes from another app over HTTP |
| `appConfig` is a constant | `appConfig(nf)` and `routes(nf)` are functions: they receive `nf`, the federation runtime returned by `initFederation()` |
| `ng build` / `ng serve` with `@angular/build` | Same builders, wrapped by the Native Federation builder (in `angular.json`: `build` → `esbuild`, `serve` → `serve-original`) |
| — | `federation.config.mjs`: what an app **exposes** and which libraries are **shared** (Angular is loaded only once) |
| — | `public/federation.manifest.json` (shell): name → URL of each remote |

### Project structure

```
nextnstream-frontend/
├── angular.json                 both projects + their build/serve/test targets
├── .github/workflows/tests.yml  CI: tests + build on every push and pull request
├── package.json                 one set of dependencies for both apps
├── tools/serve-dist.mjs         serves the production build locally (npm run serve:dist)
└── projects/
    ├── shell/
    │   ├── federation.config.mjs    host config (shares Angular)
    │   ├── public/federation.manifest.json   where the remotes are
    │   └── src/
    │       ├── main.ts / bootstrap.ts   initFederation → bootstrap(nf)
    │       └── app/
    │           ├── app.component.*      the layout grid
    │           ├── app.config.ts        providers + MODULE_LOADER token (the federation runtime)
    │           ├── app.routes.ts        plugs score-manager in at /score-manager
    │           ├── menu.ts              left menu entries
    │           ├── layout/              topbar, sidebar, footer
    │           └── pages/               home, "remote not available"
    └── score-manager/
        ├── federation.config.mjs    exposes ./routes
        └── src/
            ├── main.ts / bootstrap.ts   used only when it runs alone on :4201
            └── app/
                ├── score-manager.routes.ts   PUBLIC API: the routes the shell loads
                ├── score-manager.component.ts  the page
                ├── leaderboard/             GET /scores
                ├── submit-score/            POST /scores
                └── score.service.ts         HTTP calls (backend URL) + error messages
```

### Things to remember

- Global services the remote needs (`HttpClient`, router) are provided by the **shell**
  (`app.config.ts`). The remote's own `app.config.ts` is only used when it runs alone.
- The remote's global `styles.css` is **not** loaded inside the shell: style things with component styles.
- All apps must use the same Angular version (guaranteed here by the single `package.json`).

---

## 7. Adding another product (micro-frontend)

1. Copy `projects/score-manager` to `projects/<name>` and replace `score-manager` with `<name>` in its files.
   In `angular.json`, copy the `score-manager` block, rename it and give it a new port (e.g. 4202).
2. Set `name` and `exposes` in its `federation.config.mjs`.
3. Add `"<name>": "http://localhost:4202/remoteEntry.json"` to `projects/shell/public/federation.manifest.json`.
4. Add a route with `nf.loadRemoteModule('<name>', './routes')` in `projects/shell/src/app/app.routes.ts`
   and an entry in `projects/shell/src/app/menu.ts`.
5. Add `ng serve <name>` to the `start` script in `package.json`.

---

## 8. Updating dependencies

```powershell
npm outdated     # see what's old
npm update       # safe: stays within the allowed versions (e.g. 22.3.x)
```

The project uses **Angular 22.3** with **Native Federation v4** (`@angular-architects/native-federation` 22.3.x
+ `@softarc/native-federation-orchestrator`). The adapter follows Angular's version numbers
(22.3.x ↔ Angular 22.3.x): always update them **together**, with `ng update`, for example:

```powershell
npx ng update @angular/core@22 @angular/cli@22 @angular-architects/native-federation@22
```

Never bump only Angular with `npm install ...@latest`: the federation adapter would no longer match.

---

## 9. Debugging in Chrome

Two Chrome extensions make this project much easier to debug. Both add a tab to Chrome DevTools
(**F12**) and both are read-only: they show what is happening, they don't change your app.

| Extension | Answers the question | Works with |
|---|---|---|
| **Angular DevTools** | *What's inside my Angular app?* Components, inputs, outputs, signals, injectors, performance | `npm start` (development builds) |
| **Native Federation DevTools** | *How were my micro-frontends put together?* Shared libraries, versions, who provides each file | Native Federation **v4** apps (this project, since Angular 22) |

### 9.1 Angular DevTools

The official extension from the Angular team.

**Install:** [Chrome Web Store → Angular DevTools](https://chromewebstore.google.com/detail/angular-devtools/ienfalfjdbdpebioblfackkekamfmbnh)

**Use:**

1. `npm start`, open http://localhost:4200
2. **F12** → tab **Angular**
3. **Components**: the tree of components on the page. Click one to see its inputs, outputs and
   signals, and edit values live.
4. **Profiler**: record while you click around to see which components are updated, and how long it takes.
5. **Injector Tree**: which services are provided where. Useful to check that `HttpClient`
   comes from the shell.

**What to look at in this project:**

- Open http://localhost:4200/score-manager: the tree shows the shell layout (`nns-root`, `nns-topbar`,
  `nns-sidebar`, ...) **and** the score-manager components (`sm-score-manager`, `sm-leaderboard`,
  `sm-submit-score`) together. That's the proof that both apps share the same Angular instance.
- Select `sm-leaderboard` and watch the `scores`, `loading` and `error` signals change while you search.
- Select `nns-root` and toggle `sidebarCollapsed` to collapse the left menu without clicking.

**Notes:**

- It only works on **development** builds (`npm start`). On a production build it says that
  Angular is running in production mode.
- If the **Angular** tab doesn't appear: reload the page with DevTools already open, and check the
  extension is enabled in `chrome://extensions`.

### 9.2 Native Federation DevTools

A DevTools panel made by the Native Federation team. At startup, Native Federation compares the shared
libraries declared by the shell and by every remote, decides which files the browser really downloads,
and writes the result into an **import map**. This extension shows that decision.

**Install:** search **Native Federation DevTools** in the Chrome Web Store.

**Requirement:** it only detects apps that use the **v4 orchestrator** (`@softarc/native-federation-orchestrator`).
This project uses it since the upgrade to Angular 22. v3 apps (Angular 21 and older) are not detected.

**Use:**

1. `npm start`, open http://localhost:4200 and go to **Score Manager**, so that the remote is loaded
2. **F12** → open the Native Federation panel

**What it shows:**

- Which shared libraries (`@angular/core`, `rxjs`, ...) were **shared**, **scoped** or **skipped**,
  and with which version
- Which app (shell or score-manager) **provides** each file in the import map, and the chunks behind it

**When it's useful:**

- **Version mismatches**: if one day score-manager is built with a different Angular version than
  the shell, you see here who got which version. Typical symptoms: Angular loaded twice, or an
  injection error like `NG0203` / "No provider for HttpClient" only inside the remote.
- **Size**: check that Angular is downloaded once, from one app, and not once per micro-frontend.
- **Adding a new library** to `package.json`: check it's shared as you expect (see `shared` and
  `skip` in `federation.config.mjs`).

### 9.3 Built into Chrome (no install)

- **Network** tab:
  - filter `remoteEntry`: is score-manager's `remoteEntry.json` loaded from :4201? (status 200)
  - filter `scores`: calls to the backend, with status (`200`, `400`, `429`) and response
  - right-click a `scores` request → **Override content** to fake a backend response
    (e.g. an 11-row leaderboard) without touching the backend
- **Console**: federation errors (remote not reachable, version conflicts) are logged here
- **Lighthouse**: performance and accessibility report (use it on the production build)
