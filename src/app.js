const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

function readEntries(storePath) {
  try {
    const stored = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function writeEntries(storePath, entries) {
  fs.mkdirSync(path.dirname(storePath), { recursive: true });
  const temporaryPath = `${storePath}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(entries, null, 2), 'utf8');
  fs.renameSync(temporaryPath, storePath);
}

function sendJson(response, status, data) {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

function serveFile(response, filename, contentType) {
  fs.readFile(path.join(PUBLIC_DIR, filename), (error, content) => {
    if (error) return sendJson(response, 500, { error: 'No se pudo cargar la interfaz.' });
    response.writeHead(200, { 'content-type': contentType });
    response.end(content);
  });
}

function createApp({ storePath, clock = () => new Date() }) {
  return http.createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    if (request.method === 'GET' && url.pathname === '/api/entries') {
      return sendJson(response, 200, readEntries(storePath));
    }
    if (request.method === 'POST' && url.pathname === '/api/entries') {
      let raw = '';
      request.on('data', (chunk) => { raw += chunk; });
      request.on('end', () => {
        try {
          const { author = '', text = '' } = JSON.parse(raw || '{}');
          const cleanAuthor = String(author).trim();
          const cleanText = String(text).trim();
          if (!cleanAuthor || !cleanText) return sendJson(response, 400, { error: 'Autor y texto son obligatorios.' });
          if (cleanAuthor.length > 80 || cleanText.length > 1000) return sendJson(response, 400, { error: 'La entrada excede el tamaño permitido.' });
          const entries = readEntries(storePath);
          const entry = { id: crypto.randomUUID(), author: cleanAuthor, text: cleanText, createdAt: clock().toISOString() };
          entries.unshift(entry);
          writeEntries(storePath, entries);
          return sendJson(response, 201, entry);
        } catch {
          return sendJson(response, 400, { error: 'Entrada inválida.' });
        }
      });
      return;
    }
    if (request.method === 'GET' && url.pathname === '/') return serveFile(response, 'index.html', 'text/html; charset=utf-8');
    if (request.method === 'GET' && url.pathname === '/styles.css') return serveFile(response, 'styles.css', 'text/css; charset=utf-8');
    if (request.method === 'GET' && url.pathname === '/app.js') return serveFile(response, 'app.js', 'application/javascript; charset=utf-8');
    return sendJson(response, 404, { error: 'No encontrado.' });
  });
}

module.exports = { createApp };
