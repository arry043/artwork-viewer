import { createServer } from 'node:http';
import { shell } from './shell.mjs';
const html = await shell();
const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  if (req.url !== '/' || req.method !== 'GET') {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
  });
  res.end(html);
}).listen(port, '127.0.0.1', () => console.log('Playback Lab http://127.0.0.1:' + port));
