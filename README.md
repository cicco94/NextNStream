# NextNStream

Frontend of **NextNStream**, built as Angular micro-frontends.

Three Angular 22 apps live in this one workspace and are joined together **in the browser at runtime**
by [Native Federation](https://www.npmjs.com/package/@angular-architects/native-federation):

| Project | Role | Dev URL |
|---|---|---|
| `projects/shell` | **Host**: the NextNStream layout (topbar, left menu, footer) | http://localhost:4200 |
| `projects/score-manager` | **Remote** (micro-frontend): the Score Manager product | http://localhost:4201 |
| `projects/observability` | **Remote** (micro-frontend): what is monitored and the links to the live Grafana dashboards of every product | http://localhost:4203 |
| `projects/contacts` | **Remote** (micro-frontend): contacts of the author (mobile, email, LinkedIn, GitHub) and "Buy me a coffee" (PayPal, Revolut, bank transfer) | http://localhost:4202 |

The shell shows score-manager inside its layout at `/score-manager`, observability at `/observability` and contacts at `/contacts`.
**Live:** https://nextnstream.web.app
score-manager calls the Spring Boot backend from `../score-manager`, deployed on Google Cloud Run
(https://score-manager-791045478622.europe-west1.run.app).

## Live demo and links

| What | Link | Notes |
|---|---|---|
| **NextNStream** (live) | [nextnstream.web.app](https://nextnstream.web.app) | Home of NextNStream, served through Firebase Hosting |
| Score Manager page | [nextnstream.web.app/score-manager](https://nextnstream.web.app/score-manager) | The product, inside the layout |
| Observability page | [nextnstream.web.app/observability](https://nextnstream.web.app/observability) | Live dashboards (Grafana) of every product |
| Contacts page | [nextnstream.web.app/contacts](https://nextnstream.web.app/contacts) | Mobile, email, LinkedIn, GitHub, "Buy me a coffee" |
| Frontend on Cloud Run (direct) | [nextnstream-frontend-…run.app](https://nextnstream-frontend-791045478622.europe-west1.run.app) | Same site, original Cloud Run address |
| **Score Manager API** (live) | [score-manager-…run.app](https://score-manager-791045478622.europe-west1.run.app) | Base URL of the REST API |
| Swagger UI | […/swagger-ui.html](https://score-manager-791045478622.europe-west1.run.app/swagger-ui.html) | Try `GET /scores` and `POST /scores` from the browser |
| Database warm-up | [`GET …/status`](https://score-manager-791045478622.europe-west1.run.app/status) | Called by the frontend at startup, returns `true`/`false` |
| OpenAPI spec (JSON) | […/v3/api-docs](https://score-manager-791045478622.europe-west1.run.app/v3/api-docs) | Machine-readable API description |
| Frontend source code | [github.com/cicco94/NextNStream](https://github.com/cicco94/NextNStream) | This repository |
| Backend source code | [github.com/cicco94/score-manager](https://github.com/cicco94/score-manager) | Java 27 + Spring Boot 4.2 |
| Docker images | [d8rcicco94/nextnstream-frontend](https://hub.docker.com/r/d8rcicco94/nextnstream-frontend) · [d8rcicco94/score-manager](https://hub.docker.com/r/d8rcicco94/score-manager) | Public copies; Cloud Run deploys from Google Artifact Registry |

### How the frontend calls the backend

The frontend uses the **Score Manager** backend ([github.com/cicco94/score-manager](https://github.com/cicco94/score-manager)),
deployed on Google Cloud Run. There is **one backend URL for every environment** (local, Docker, Cloud Run):
`SCORE_API_BASE_URL` in `projects/score-manager/src/app/score.service.ts`.

```
browser
  │  1. opens https://nextnstream.web.app
  ▼
Firebase Hosting          free address + HTTPS, forwards every request to Cloud Run
  ▼
Cloud Run: nextnstream-frontend   (nginx + Angular shell + score-manager micro-frontend)
  │  2. the page calls the API directly from the browser
  ▼
https://score-manager-791045478622.europe-west1.run.app/scores
  │     backend on Cloud Run (Spring Boot)
  │  3. reads / writes
  ▼
database
```

- `GET /scores?gameId={id}&username={name}` loads the leaderboard (top 10 + the player's personal best);
  the backend allows **one call per second** per caller (also for `POST /scores` and `GET /status`).
- `POST /scores` with `{ "gameId", "username", "score" }` stores a new score.
- The browser accepts the answers only because the backend lists the frontend's address in its CORS
  configuration (`score-manager.cors.allowed-origins`). A new frontend address (another domain, another port)
  must be added there, see [Which backend is used](#which-backend-is-used).
- Full API reference: [Swagger UI](https://score-manager-791045478622.europe-west1.run.app/swagger-ui.html).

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

**Warm-up hack.** Cloud Run and the database go to sleep when nobody uses them, so the first real request is slow.
To hide that, the frontend calls the backend's `GET /status` (it pings the database) and ignores the answer:

- when the app starts (`provideAppInitializer` in `projects/shell/src/app/app.config.ts`)
- when the Score Manager page opens (constructor of `ScoreManagerComponent`)

Both use `warmUpBackend()` (`warm-up.ts` in the shell and in score-manager). It never blocks the page, and two calls
within 5 seconds become one (the timestamp is shared on `globalThis`), because `/status` is rate limited (1 request per second).
The backend allows `GET /status` from the frontend's origins in its CORS configuration.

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
npm start     # starts all the apps (shell + micro-frontends)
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
npm start                # starts score-manager (4201), contacts (4202), observability (4203) and shell (4200)
```

Open **http://localhost:4200**. Stop everything with **Ctrl + C** in the terminal.

Code changes reload automatically in the browser, in all the apps.

### Other ways to run

| Command | What it does |
|---|---|
| `npm start` | All apps together (the usual choice) |
| `npm run start:shell` | Only the shell on :4200 (score-manager shows "not available") |
| `npm run start:score-manager` | Only score-manager on :4201, without the layout. Handy when you work only on that product |
| `npm run start:contacts` | Only contacts on :4202, without the layout |
| `npm run start:observability` | Only observability on :4203, without the layout |
| `npm test` | All unit tests once (score-manager, then shell) |
| `npx ng test score-manager` | Tests of one project in **watch mode** (re-run on every save) |
| `npx ng test shell` | Same, for the shell |
| `npm run build` | Production build of all the apps into `dist/` |
| `npm run serve:dist` | Serves the production build (after `npm run build`) on :4200, :4201, :4202 and :4203 |
| `npm run docker:up` / `docker:down` | Builds and runs the whole frontend in Docker on :4200 ([Docker](#4b-docker-and-deploy-on-google-cloud)) |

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
  - `shell/src/app/app.component.spec.ts`: layout renders, the menu starts closed and opens with ☰
  - `shell/src/app/ads/ad-slot.component.spec.ts`: no ad and no Google script until AdSense is configured; then one labelled ad
  - `shell/src/app/warm-up.spec.ts`: the warm-up calls `GET /status`, only once within 5 s, and ignores errors
  - `shell/src/app/app.routes.spec.ts`: score-manager is loaded, fallback page when it's down (with a fake federation runtime)
  - `score-manager/src/app/score.service.spec.ts`: HTTP calls to `/scores`, error messages
  - `score-manager/src/app/leaderboard/leaderboard.component.spec.ts`: table, highlight, 429 message
  - `contacts/src/app/contacts.component.spec.ts`: the four contacts and their links, copy button, PayPal link with €2, Revolut link and IBAN copy

**On GitHub (CI):** `.github/workflows/tests.yml` runs `npm ci`, `npm test` and `npm run build`
on every push and pull request (Node 24, Ubuntu). See the results in the repository's **Actions** tab.

**Manual end-to-end check:**

1. `npm start` (the backend on Cloud Run is used by default).
2. Go to http://localhost:4200/score-manager.
3. Submit a score (game 1, your username, 100): you get *"Score saved (id …)"*.
4. In Leaderboard, search game 1 + your username: your row is highlighted.
5. Click "Show" twice very quickly: the second click gets the *"wait a second and try again"* message (backend rate limit).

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
npm run build          # builds all the apps into dist/
npm run serve:dist     # serves them: shell on :4200, score-manager on :4201, contacts on :4202, observability on :4203
```

Open **http://localhost:4200**. Stop with **Ctrl + C**.

> **Stop `npm start` first.** Both use ports 4200 and 4201: if the dev servers are still running,
> `serve:dist` fails with `EADDRINUSE` (address already in use).

`serve:dist` runs `tools/serve-dist.mjs`, a small web server with no extra dependencies that
behaves like the production servers should:

- **score-manager** (:4201), **contacts** (:4202) and **observability** (:4203) are served with CORS headers, so the shell can load them
- **shell** (:4200) sends `index.html` for unknown URLs, so reloading `/score-manager` works
- the API is called directly on Cloud Run, like in development

The built shell still loads score-manager from `http://localhost:4201` (from `federation.manifest.json`),
so this works on your PC only. For a real server, see the production steps above.

If the backend is down, the pages still work but the Score Manager shows *"backend is not reachable"*.

---

## 4b. Docker and deploy on Google Cloud

The whole frontend (shell + every micro-frontend) is packaged in **one Docker image** and deployed as
**one Cloud Run service**. The backend is not part of it: the browser calls the backend already
deployed on Cloud Run ([Which backend is used](#which-backend-is-used)).

```
nextnstream-frontend image (nginx)
├── /                          shell (layout + home)
├── /mfe/score-manager/        score-manager micro-frontend
├── /mfe/observability/        observability micro-frontend
└── /mfe/contacts/             contacts micro-frontend
browser ──► https://…run.app/scores   backend (separate, already online)
```

### Run it locally with Docker

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) running.

```powershell
npm run docker:up      # = docker compose up --build -d
```

Open **http://localhost:4200**. Stop it with `npm run docker:down`; see the logs with `docker compose logs -f`.
The first build takes a few minutes (it runs `npm ci` and `ng build` inside Docker); the next ones are cached.
Stop `npm start` / `npm run serve:dist` first: they use the same port 4200.

Without Compose:

```powershell
docker build -t nextnstream-frontend .
docker run --rm -p 4200:8080 nextnstream-frontend
```

### How the image works

- **Multi-stage build** (`Dockerfile`): `node:24-slim` runs `npm ci` and `npm run build`; only the built
  files go into `nginx:stable-alpine`, so the final image is small and has no Node.js inside.
- **nginx** (`docker/nginx.conf.template`):
  - listens on `$PORT` (8080 by default), the port Cloud Run gives to the container
  - serves the shell at `/`, score-manager at `/mfe/score-manager/`, observability at `/mfe/observability/` and contacts at `/mfe/contacts/`: everything comes from the
    **same address**, so loading the micro-frontend needs no CORS
  - generates `federation.manifest.json` on every request from the address the site was opened with
    (`http://localhost:4200/...` locally, `https://<service>.run.app/...` on Cloud Run): the **same image**
    works everywhere, with no configuration
  - sends `index.html` for page URLs, so reloading `/score-manager` works
  - caches hashed bundles for 1 year, and always revalidates `index.html`, `remoteEntry.json` and the manifest,
    so a new deployment is visible immediately

### Deploy from your PC with one command: `deploy.ps1`

```powershell
.\deploy.ps1
```

The script always uses **the code in this folder** (committed or not, no `git push` needed) and:

1. builds the image and tags it twice: `europe-west1-docker.pkg.dev/score-manager-516407/nextnstream/nextnstream-frontend:latest`
   (Google **Artifact Registry**, created automatically the first time) and `d8rcicco94/nextnstream-frontend:latest` (Docker Hub)
2. **checks the image** in a test container on http://localhost:4399 (CORS headers and federation manifest)
   and stops if something is wrong, before publishing anything
3. pushes it to both registries
4. deploys the **Artifact Registry** image on Cloud Run and checks that the new revision runs exactly the image
   just pushed. Cloud Run does not deploy from Docker Hub directly: it reads Docker Hub through Google's mirror
   (`mirror.gcr.io`), which may not have a freshly pushed image yet (*Image ... not found*)

Requirements, once: Docker Desktop running and `docker login` (Docker Hub); the Google Cloud CLI installed
(`winget install --id Google.CloudSDK -e`, then reopen the terminal) and `gcloud init` with the project
`score-manager-516407`. The script stops immediately if `docker`, `gcloud` or `curl.exe` is missing.
The manual steps below do the same thing one by one.

### Publish the image on Docker Hub

The image is published as [`d8rcicco94/nextnstream-frontend`](https://hub.docker.com/r/d8rcicco94/nextnstream-frontend)
(same account as the backend, `d8rcicco94/score-manager`).

```powershell
docker login                                                   # once, with your Docker Hub account
docker build -t d8rcicco94/nextnstream-frontend:latest .
docker push d8rcicco94/nextnstream-frontend:latest
```

To keep older versions, also push a version tag, e.g. `0.1.0` (from `package.json`):

```powershell
docker tag d8rcicco94/nextnstream-frontend:latest d8rcicco94/nextnstream-frontend:0.1.0
docker push d8rcicco94/nextnstream-frontend:0.1.0
```

Notes:

- if your Docker Hub account uses two-factor authentication, `docker login` wants an **access token**
  instead of the password (Docker Hub → Account settings → Personal access tokens)
- the first push creates the repository as **public**; make it private in Docker Hub if needed

Anyone can then run the frontend without the source code:

```powershell
docker run --rm -p 4200:8080 d8rcicco94/nextnstream-frontend
```

### Deploy on Google Cloud Run

With the [gcloud CLI](https://cloud.google.com/sdk/docs/install) logged in to your project
(`gcloud auth login`, `gcloud config set project <project-id>`), use **one** of these two ways.

**A. From the Docker Hub image** (recommended: nothing is built on Google's side, Cloud Run runs exactly
the image you pushed, see [Publish the image on Docker Hub](#publish-the-image-on-docker-hub)):

```bash
gcloud run deploy nextnstream-frontend --image docker.io/d8rcicco94/nextnstream-frontend:latest \
  --region europe-west1 --allow-unauthenticated
```

To release a new version: build and push the image again, then run the same command.

> ⚠️ Cloud Run reads Docker Hub images through Google's mirror (`mirror.gcr.io`): right after a push it may answer
> *Image ... not found* or still use the previous `latest`. For a reliable deploy use `deploy.ps1`, which deploys
> from Google Artifact Registry instead.

**B. From the source code**, from this folder (Cloud Build builds the `Dockerfile` for you):

```bash
gcloud run deploy nextnstream-frontend --source . --region europe-west1 --allow-unauthenticated
```

In both cases gcloud prints the URL of the site at the end,
e.g. `https://nextnstream-frontend-<id>.europe-west1.run.app`.

**Then allow that URL in the backend**, otherwise the browser blocks the calls to the API (CORS):

```bash
gcloud run services update score-manager --region europe-west1 \
  --update-env-vars "^;^SCORE_MANAGER_CORS_ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4201,https://nextnstream-frontend-<id>.europe-west1.run.app"
```

The backend must be a version that includes `CorsConfig` (see `score-manager/docs/configuration.md`).

### A nice address: `https://nextnstream.web.app` (Firebase Hosting)

The site is published at **https://nextnstream.web.app** (also https://nextnstream.firebaseapp.com) instead of the long
Cloud Run address `https://nextnstream-frontend-791045478622.europe-west1.run.app`.

**What Firebase is, in short.** Firebase is a Google platform with many services for apps (databases, login,
notifications, hosting...). NextNStream uses **only one: Firebase Hosting**, as a front door with a nice name:

```
user ──► nextnstream.web.app (Firebase Hosting) ──► Cloud Run: nextnstream-frontend (nginx + Angular)
```

- **What it gives, for free:** the `nextnstream.web.app` address, HTTPS with a certificate managed by Google, a CDN,
  and later the option to connect a custom domain (e.g. `nextnstream.com`) with a free certificate.
- **What it does NOT do:** it doesn't run any code and doesn't store the site. Every request is forwarded to the
  Cloud Run service, so `firebase/public/` is intentionally empty (an `index.html` there would be served instead of the app).
- **New versions:** nothing to do on Firebase. Deploy the frontend on Cloud Run as usual (`.\deploy.ps1`) and
  Firebase forwards to the new version immediately.

**What we set up**

| Where | What |
|---|---|
| `firebase.json` | Rewrite of every path (`**`) to the Cloud Run service `nextnstream-frontend` in `europe-west1`; site `nextnstream` |
| `.firebaserc` | Google Cloud project `score-manager-516407` (Firebase was enabled on the same project) |
| `firebase/public/` | Empty on purpose: nothing is uploaded to Firebase |
| `package.json` | `npm run deploy:firebase` (= `firebase deploy --only hosting`), needed only when `firebase.json` changes |
| `docker/nginx.conf.template` | Behind Firebase, Cloud Run receives the request with its own `run.app` host. Firebase passes the original domain in the `X-Fh-Requested-Host` header: nginx uses it to build `federation.manifest.json`, so the micro-frontends are loaded from `nextnstream.web.app` too. The files also have CORS headers, so loading them from the other address works as well |
| Backend `score-manager.cors.allowed-origins` | `https://nextnstream.web.app` and `https://nextnstream.firebaseapp.com` added: for the browser they are new sites, and without them the API calls would be blocked |

**How it was created** (once, PowerShell, from this folder):

```powershell
npm install -g firebase-tools                         # Firebase CLI
firebase login                                        # sign in with the Google account
firebase projects:addfirebase score-manager-516407    # enable Firebase on the Google Cloud project
firebase hosting:sites:create nextnstream             # reserve nextnstream.web.app
npm run deploy:firebase                               # publish firebase.json
```

### Search engines (SEO)

The site is built to be found on Google at **https://nextnstream.web.app**:

| What | Where | Why |
|---|---|---|
| Title, meta description, canonical URL | `projects/shell/src/index.html` | What Google shows in the results; the canonical tells it which address is the real one |
| Open Graph / Twitter tags + preview image (1200×630) | `index.html`, `projects/shell/public/og-image.jpg` | Preview with image and text when the link is shared on LinkedIn, WhatsApp, Slack, X... |
| Structured data (JSON-LD) | `index.html` | Describes the website, the author (with LinkedIn and GitHub) and Score Manager |
| Static summary inside `<nns-root>` | `index.html` | Readable without JavaScript (search engines, previews); Angular replaces it when it starts |
| A title and a description per page | `title` and `data.description` in `app.routes.ts`, applied by `seo.service.ts` | Each page has its own snippet; canonical and `og:url` follow the current page |
| `robots.txt` and `sitemap.xml` | `projects/shell/public/` | Tell search engines what to index; **add a `<url>` to the sitemap for every new page** |
| `X-Robots-Tag: noindex` on `*.run.app` | `docker/nginx.conf.template` | The same site on the Cloud Run address is not indexed, so there's no duplicate content |
| Favicon | `projects/shell/public/favicon.svg` | Icon in the browser tab and in Google's results |

`deploy.ps1` checks that `robots.txt`, `sitemap.xml` and `og-image.jpg` are in the image before publishing it.

**Once after deploying** (not code):

1. [Google Search Console](https://search.google.com/search-console): add the property `https://nextnstream.web.app/`
   (URL prefix), verify it with the *HTML tag* method (put the `<meta name="google-site-verification" ...>` tag in
   `index.html` and deploy), then submit `sitemap.xml` and use *URL inspection → Request indexing* on the home page.
2. Optional: the same on [Bing Webmaster Tools](https://www.bing.com/webmasters) (it can import from Search Console).
3. Check the link preview with the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).
4. Link the site from LinkedIn (Featured), the GitHub profile README and your CV: links from other sites are what
   make a new site rank.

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
| *"Too many requests: wait a second and try again"* | Backend rate limit: 1 request per second per caller on `/scores` and `/status`. Wait a second |
| Port 4200/4201 already in use / `EADDRINUSE` | `npm start`, `npm run serve:dist` or the Docker container is still running: close it (Ctrl + C, `npm run docker:down`) or end the `node` process in Task Manager |
| `docker compose` fails with *cannot connect to the Docker daemon* | Start Docker Desktop and wait until it says it's running |
| On Cloud Run the Score Manager calls fail with a CORS error | Add the frontend's Cloud Run URL to the backend's allowed origins ([Deploy on Google Cloud Run](#deploy-on-google-cloud-run)) |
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
├── Dockerfile                   one image with the whole frontend (nginx)
├── deploy.ps1                   build + check + push + deploy on Cloud Run from your PC
├── compose.yaml                 docker compose up --build → http://localhost:4200
├── docker/nginx.conf.template   nginx config of the image (incl. noindex on run.app)
├── .github/workflows/tests.yml  CI: tests + build on every push and pull request
├── package.json                 one set of dependencies for all the apps
├── tools/serve-dist.mjs         serves the production build locally (npm run serve:dist)
└── projects/
    ├── shell/
    │   ├── federation.config.mjs    host config (shares Angular)
    │   ├── public/federation.manifest.json   where the remotes are
    │   └── src/
    │       ├── main.ts / bootstrap.ts   initFederation → bootstrap(nf)
    │       └── app/
    │           ├── app.component.*      the layout grid (menu closed at startup, responsive)
    │           ├── app.config.ts        providers + MODULE_LOADER token (the federation runtime) + warm-up at startup
    │           ├── warm-up.ts           HACK: GET /status on the backend, to wake up the database
    │           ├── ads/                 Google AdSense: ad slot at the bottom of every page + its config
    │           ├── app.routes.ts        plugs the micro-frontends in at /score-manager, /observability and /contacts
    │           ├── menu.ts              left menu entries
    │           ├── layout/              topbar, sidebar, footer
    │           └── pages/               home (pillars, flow diagram, product cards), privacy, "remote not available"
    ├── score-manager/
    │   ├── federation.config.mjs    exposes ./routes
    │   └── src/
    │       ├── main.ts / bootstrap.ts   used only when it runs alone on :4201
    │       └── app/
    │           ├── score-manager.routes.ts   PUBLIC API: the routes the shell loads
    │           ├── score-manager.component.ts  the page (calls the warm-up when it opens)
    │           ├── warm-up.ts               same warm-up helper as the shell
    │           ├── leaderboard/             GET /scores
    │           ├── submit-score/            POST /scores
    │           └── score.service.ts         HTTP calls (backend URL) + error messages
    ├── observability/
    │   ├── federation.config.mjs    exposes ./routes
    │   └── src/app/
    │       ├── observability.routes.ts      PUBLIC API: the routes the shell loads at /observability
    │       ├── observability.component.*    the page: what is monitored + one card per product with its dashboards
    │       └── observability.ts             products and dashboard links (edit here to add a dashboard or a tool)
    └── contacts/
        ├── federation.config.mjs    exposes ./routes
        └── src/app/
            ├── contacts.routes.ts       PUBLIC API: the routes the shell loads at /contacts
            ├── contacts.component.*     the page: one card per contact (with "Copy") + "Buy me a coffee"
            └── contacts.ts              the contact data and the coffee settings: PayPal link, amount, Revtag, IBAN (edit here)
```

### Responsive layout (phones)

The site looks the same on a phone as on a PC, adapted to the screen (breakpoint **768 px**, set in
`app.component.ts` and the `@media` rules):

- the left menu starts **closed (icon rail)**, on phones as on a PC; on a phone ☰ opens it **over** the page
  with a dark backdrop, and it closes after choosing a page or tapping outside it
- all the grids use `minmax(min(100%, …), 1fr)`, so cards never overflow narrow screens; titles scale with `clamp()`
- the data-flow diagram switches to a **vertical** version under 600 px, readable without zooming
- Score Manager's forms use the full width on phones; the topbar hides the user name under 480 px
- the layout height uses `100dvh`, the real visible height on mobile browsers

To try it on a PC: Chrome DevTools (F12) → device toolbar (Ctrl+Shift+M) → pick a phone.

### "Buy me a coffee" (Contacts page)

The Contacts page invites visitors to offer a coffee (**€2**) in three separate ways:

- **PayPal**: a button that opens `https://paypal.me/AndreaCiccotta/2EUR`, with the amount already filled in
  (`paypal.me/<user>/<amount><currency>`)
- **Revolut**: a button that opens `https://revolut.me/andreal3nj` (Revtag `@andreal3nj`). On a phone with the
  Revolut app it opens the payment screen directly; otherwise a Revolut web page lets anyone pay by card or
  Apple Pay. The payer types the amount (personal revolut.me links can't pre-fill it), so the button says
  "suggested €2". For non-Revolut payers, *Revtag discoverability* must be on in the Revolut app; Revolut caps
  card payments received via the link (about £250/week)
- **Bank transfer (IBAN)**: account holder, IBAN (shown in groups of 4, validated) and a suggested reference,
  with a **Copy IBAN** button that copies it without spaces, ready for any banking app (SEPA transfer)

No payment goes through NextNStream: the site only shows links and the bank details, the payment happens on
PayPal, Revolut or in the payer's banking app. So there are no API keys, no backend changes and no card data to protect.
To change the amount, the PayPal user, the Revtag or the IBAN, edit `COFFEE` in `projects/contacts/src/app/contacts.ts`.

### Advertising (Google AdSense)

One discreet ad is shown **at the bottom of every page, just above the bottom bar** (`ads/ad-slot.component.ts`,
placed after `<router-outlet>` in `app.component.html`):

- it **scrolls with the page**: never fixed, floating or covering content (AdSense also forbids ads in floating boxes)
- fixed size per screen width, so the page never jumps: **320×50** on phones, **468×60** on tablets, **728×90** on PCs
- labelled "Advertisement"; one ad per page load (AdSense forbids refreshing ads)
- **inactive until configured**: while `ADSENSE` in `ads/adsense.config.ts` is empty, nothing is shown and
  Google's script is never loaded

The bottom bar links to a **Privacy** page (`/privacy`), which AdSense requires: it explains the advertising cookies,
the data sent to Score Manager, hosting logs and payments. Review it before going live (it's not legal advice).

**How to switch the ads on** (once):

1. Sign up at [adsense.google.com](https://adsense.google.com) and add the site `https://nextnstream.web.app`.
   If AdSense doesn't accept a `web.app` address, connect your own domain first (see Firebase Hosting above).
2. ✅ Site verification (publisher ID `ca-pub-1395357315920851`) is already in place: the AdSense script and the
   `google-adsense-account` meta tag in `projects/shell/src/index.html`, and `projects/shell/public/ads.txt`.
   After deploying, check https://nextnstream.web.app/ads.txt and click *Verify* in AdSense.
3. Wait for Google's review (days to weeks). Small sites with little text are sometimes rejected: more content helps.
4. **Consent banner (required in the EU):** AdSense → *Privacy & messaging* → *European regulations* → create and
   publish the message. It's Google's own certified consent tool: no code needed, the AdSense script shows it.
5. Create a display ad unit (AdSense → *Ads* → *By ad unit* → *Display ads*), put its ID in `slot` in
   `ads/adsense.config.ts` (`client` is already set) and deploy.
   **Keep _Auto ads_ off** (AdSense → *Ads* → *By site*): otherwise Google adds its own ads anywhere on the page,
   including full-screen and sticky ones, and the site is no longer "minimally invasive".
6. **Payments:** AdSense pays in Italy by **SEPA bank transfer** (not PayPal: PayPal Hyperwallet is US-only).
   Add the Revolut IBAN under *Payments → Payments info*, with the account holder name exactly as on the account;
   in Italy Google verifies the account with a small test deposit. Earnings are paid monthly once they reach
   the payment threshold shown in AdSense.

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
  `sm-submit-score`) together. That's the proof that the shell and the micro-frontends share the same Angular instance.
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
