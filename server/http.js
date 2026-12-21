import { readFileSync } from 'node:fs';
const files = new Map(
  [
    'index.html',
    'style.css',
    'hills.svg',
    'app.js',
    'account.js',
    'translations.js',
    'lessons.js',
  ].map((name) => [
    '/' + name,
    readFileSync(new URL('../public/' + name, import.meta.url)),
  ])
);
const types = {
  js: 'text/javascript',
  html: 'text/html',
  css: 'text/css',
  svg: 'image/svg+xml',
};
export function handler(service, origin) {
  return async function (req, res) {
    const path = req.url.split('?')[0];
    const asset = path === '/' ? '/index.html' : path;
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; script-src-attr 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"
    );
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'GET' && files.has(asset)) {
      res.setHeader(
        'Content-Type',
        types[asset.split('.').pop()] + '; charset=utf-8'
      );
      return res.end(files.get(asset));
    }
    res.setHeader('Content-Type', 'application/json');
    const send = (status, data) => {
      res.statusCode = status;
      res.end(JSON.stringify(data));
    };
    if (!path.startsWith('/api/')) return send(404, { error: 'missing' });
    if (
      req.method !== 'GET' &&
      (req.headers.origin !== origin ||
        req.headers['content-type'] !== 'application/json')
    )
      return send(403, { error: 'origin' });
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 1048576) return send(413, { error: 'large' });
        chunks.push(chunk);
      }
      const token = req.headers.cookie?.match(
        /(?:^|; *)sid=([a-f0-9]{64})(?:;|$)/
      )?.[1];
      const body = size ? JSON.parse(Buffer.concat(chunks).toString()) : {};
      const reply = await service(
        req.method,
        path,
        body,
        token,
        req.socket.remoteAddress
      );
      if (reply.token !== undefined)
        res.setHeader(
          'Set-Cookie',
          'sid=' +
            reply.token +
            '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
            (reply.token ? 604800 : 0) +
            (origin.startsWith('https:') ? '; Secure' : '')
        );
      send(reply.status, reply.body);
    } catch (e) {
      send(e instanceof SyntaxError ? 400 : 500, { error: 'request' });
    }
  };
}
