import http from 'node:http';
import { readFile } from 'node:fs/promises';

const server = http.createServer(async (request, response) => {
  try {
    const path = new URL(request.url, 'http://127.0.0.1:4173').pathname;
    if (path === '/images/ai-masterni-classroom-hero.webp') {
      const bytes = await readFile(new URL('../images/ai-masterni-classroom-hero.webp', import.meta.url));
      response.writeHead(200, { 'content-type': 'image/webp', 'content-length': bytes.length });
      response.end(bytes); return;
    }
    const manifest = path === '/audio/verified-recordings.json';
    const audio = path.match(/^\/audio\/ch([1-9]|[12][0-9]|30)\.wav$/);
    if (manifest || audio) {
      const filename = manifest ? 'verified-recordings.json' : 'ch' + audio[1] + '.wav';
      try {
        const bytes = await readFile(new URL('../audio/' + filename, import.meta.url));
        response.writeHead(200, { 'content-type': manifest ? 'application/json' : 'audio/wav', 'content-length': bytes.length });
        response.end(bytes);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        response.writeHead(404);
        response.end('Recording not available');
      }
      return;
    }
    const html = await readFile(new URL('../index.html', import.meta.url));
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(html);
  } catch {
    response.writeHead(500);
    response.end('Unable to load Smart Reader prototype');
  }
});

server.listen(Number(process.env.PORT || 4173), '127.0.0.1');
