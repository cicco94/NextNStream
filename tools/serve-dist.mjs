// Serves the PRODUCTION build locally, like a real web server would:
//   - score-manager  → http://localhost:4201  (with CORS, so the shell can load it)
//   - shell          → http://localhost:4200  (SPA fallback + /api proxied to the backend)
// Uses only Node's built-in modules: no extra dependency needed.
//
// Usage: npm run build && npm run serve:dist
import { createServer, request } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const BACKEND = process.env.BACKEND_URL ?? 'http://localhost:8080';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

/** Forwards /api/... to the backend, removing the /api prefix (same as proxy.conf.json in dev). */
function proxyToBackend(req, res) {
  const target = new URL(req.url.replace(/^\/api/, '') || '/', BACKEND);
  const upstream = request(target, { method: req.method, headers: { ...req.headers, host: target.host } }, (r) => {
    res.writeHead(r.statusCode ?? 502, r.headers);
    r.pipe(res);
  });
  upstream.on('error', () => {
    res.writeHead(502, { 'content-type': 'text/plain' });
    res.end(`Backend not reachable at ${BACKEND}`);
  });
  req.pipe(upstream);
}

function staticServer({ name, dir, port, cors = false, spa = false, api = false }) {
  const root = resolve(dir);

  createServer(async (req, res) => {
    if (api && req.url.startsWith('/api/')) return proxyToBackend(req, res);
    if (cors) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      if (req.method === 'OPTIONS') return res.writeHead(204).end();
    }

    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = normalize(join(root, path));
    if (!file.startsWith(root)) return res.writeHead(403).end(); // no "../" tricks

    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    } catch {
      // Unknown URL without a file extension (e.g. /score-manager) → Angular's index.html
      if (spa && !extname(path)) file = join(root, 'index.html');
    }

    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    }
  }).listen(port, () => console.log(`${name.padEnd(14)} http://localhost:${port}  (${dir})`));
}

staticServer({ name: 'score-manager', dir: 'dist/score-manager/browser', port: 4201, cors: true });
staticServer({ name: 'shell', dir: 'dist/shell/browser', port: 4200, spa: true, api: true });
console.log(`/api → ${BACKEND}   (Ctrl + C to stop)`);
