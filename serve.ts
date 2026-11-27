// Gobble Dash — tiny static server for local play-testing only.
// Serves game/ at http://127.0.0.1:PORT/ so the game can be opened in a
// desktop browser exactly as a static host would serve it.
// Usage: node serve.ts [--port 8080]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(new URL('.', import.meta.url).pathname, 'game');
const port = Number(process.argv.find((a) => a.startsWith('--port='))?.split('=')[1] ?? process.argv[process.argv.indexOf('--port') + 1] ?? 8080);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer((req, res) => {
  console.log(`[req] ${req.method} ${req.url} origin=${req.headers.origin || '-'} lna=${req.headers['access-control-request-private-network'] || '-'}`);
  // Answer Local Network Access preflights so a desktop browser may load
  // this test server from a page: Access-Control-Allow-Private-Network.
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'access-control-allow-origin': '*',
      'access-control-allow-private-network': 'true',
      'access-control-allow-methods': 'GET, OPTIONS',
    });
    res.end();
    return;
  }
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  let path = normalize(join(root, decodeURIComponent(url.pathname)));
  if (!path.startsWith(root)) { res.writeHead(403); res.end('forbidden'); return; }
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
  if (!existsSync(path)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
  res.end(readFileSync(path));
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Gobble Dash serving game/ at http://127.0.0.1:${port}/`);
});
