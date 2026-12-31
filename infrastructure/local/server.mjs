import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';

const assets = new Map(['index.html','portal.css','portal.js','progress.mjs','dashboard.mjs'].map(file => [
  file, readFileSync(new URL(file, import.meta.url))
]));
const {version} = JSON.parse(readFileSync(process.env.VERSION_FILE || '/version.json'));
const probes = {
  learn:'gateway/version.json', admin:'admin/version.json', api:'api:4000/health',
  worker:'worker:4001/ready', grafana:'grafana:3000/api/health',
  prometheus:'prometheus:9090/-/ready', minio:'minio:9000/minio/health/live',
  loki:'loki:3100/ready'
};
let cached, expires = 0;
function health() {
  if (Date.now() < expires) return cached;
  expires = Date.now() + 5000;
  cached = Promise.all(Object.entries(probes).map(async ([key, target]) => {
    try {
      const res = await fetch('http://' + target, {method:key==='minio'?'HEAD':'GET', signal:AbortSignal.timeout(2200), redirect:'error'});
      if (!res.ok) console.warn('Probe', key, res.status);
      const ok = res.ok && (!target.endsWith('.json') || (await res.json()).version === version);
      if (!res.bodyUsed) await res.body?.cancel();
      return [key, ok];
    } catch (err) { console.warn('Probe', key, err.cause?.code || err.name); return [key,false]; }
  })).then(Object.fromEntries);
  return cached;
}
createServer(async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
  res.setHeader('X-Content-Type-Options','nosniff');
  if (req.method !== 'GET') return res.writeHead(405).end();
  if (req.url === '/health') {
    res.setHeader('Content-Type','application/json');
    return res.end(JSON.stringify({version, services:await health()}));
  }
  const key = req.url === '/' ? 'index.html' : req.url.slice(1);
  if (!assets.has(key)) return res.writeHead(404).end();
  res.setHeader('Content-Type',({'index.html':'text/html','portal.js':'text/javascript','progress.mjs':'text/javascript','dashboard.mjs':'text/javascript','portal.css':'text/css'})[key]+'; charset=utf-8');
  res.end(assets.get(key));
}).listen(8080, process.env.BIND_ADDRESS || '0.0.0.0');
