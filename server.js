const http = require('http');

const TARGET = process.env.TARGET_URL || 'https://src-ssrf.bytedance.net/ssrf';

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  if (u.pathname === '/fetch') {
    const url = u.searchParams.get('url') || TARGET;
    try {
      const r = await fetch(url, { redirect: 'manual' });
      const body = await r.text();
      const headers = {};
      for (const [k, v] of r.headers.entries()) headers[k] = v;
      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('STATUS=' + r.status + '\nHEADERS=' + JSON.stringify(headers) + '\nBODY_START\n' + body + '\nBODY_END\n');
    } catch (e) {
      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('ERR ' + (e && e.message));
    }
    return;
  }
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('probe ok ' + new Date().toISOString() + '\n');
});

const port = Number(process.env.PORT || 8080);
server.listen(port, () => console.log('listening ' + port));
