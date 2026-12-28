// Zero-dependency server: serves the site and caches view counts. Run: node server.js  (Node 18+)
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const TTL_MS = 30000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png' };

// Post IDs come from js/data.js, so there is only one list to maintain.
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/data.js'), 'utf8'), sandbox);
const IDS = sandbox.window.SOU.posts.map(p => p.id);

let cache = { at: 0, views: {} };
let pending = null;

async function refresh() {
  const views = { ...cache.views };
  let ok = 0;
  await Promise.all(IDS.map(async id => {
    try {
      const res = await fetch(`https://api.fxtwitter.com/status/${id}`, {
        headers: { 'User-Agent': 'sou-fan-site/1.0' }, signal: AbortSignal.timeout(6000)
      });
      const data = await res.json();
      const v = (data.tweet || data.status)?.views;
      if (Number.isFinite(v)) { views[id] = v; ok++; }
    } catch (err) { console.warn(`views ${id}: ${err.message}`); }
  }));
  // If nothing came back, report nothing, so the page does not call old numbers "live".
  cache = { at: Date.now(), views: ok ? views : {} };
}

http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/api/stats') {
    if (Date.now() - cache.at > TTL_MS) {
      pending ||= refresh().finally(() => { pending = null; });
      await pending;
    }
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ views: cache.views, updated: cache.at }));
  }
  // Only the page and its three public folders are served.
  const file = url === '/' ? 'index.html' : url.slice(1);
  if (!/^(index\.html|(assets|css|js)\/[\w-]+\.(png|css|js))$/.test(file)) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(path.join(ROOT, file), (err, body) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': file.startsWith('assets/') ? 'public, max-age=86400' : 'no-cache' });
    res.end(body);
  });
}).listen(PORT, () => console.log(`Sou site on http://localhost:${PORT}`));
