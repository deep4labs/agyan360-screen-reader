import http from 'node:http';
import { readFile } from 'node:fs/promises';

const server = http.createServer(async (request, response) => {
  try {
    const path = new URL(request.url, 'http://127.0.0.1:4173').pathname;
    // Explicit allowlist: these are the three existing, verified recording files.
    const audio = path.match(/^\/audio\/ch([123])\.wav$/);
    if (audio) {
      const bytes = await readFile(new URL('../audio/ch' + audio[1] + '.wav', import.meta.url));
      response.writeHead(200, { 'content-type': 'audio/wav', 'content-length': bytes.length });
      response.end(bytes);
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

server.listen(4173, '127.0.0.1');
