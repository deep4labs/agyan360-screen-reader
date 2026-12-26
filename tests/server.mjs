import http from 'node:http';
import { readFile } from 'node:fs/promises';

const server = http.createServer(async (_request, response) => {
  try {
    const html = await readFile(new URL('../index.html', import.meta.url));
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(html);
  } catch {
    response.writeHead(500);
    response.end('Unable to load Smart Reader prototype');
  }
});

server.listen(4173, '127.0.0.1');
