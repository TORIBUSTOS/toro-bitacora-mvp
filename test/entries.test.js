const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { createApp } = require('../src/app');

function makeStorePath() {
  return path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bitacora-test-')), 'entries.json');
}

async function request(app, method, pathname, body) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  try {
    return await fetch(`http://127.0.0.1:${port}${pathname}`, {
      method,
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('creates entries, lists newest first, and preserves them after restart', async () => {
  const storePath = makeStorePath();
  const clock = (() => {
    const dates = ['2026-08-24T10:00:00.000Z', '2026-08-24T10:01:00.000Z'];
    return () => new Date(dates.shift());
  })();
  const firstApp = createApp({ storePath, clock });

  let response = await request(firstApp, 'POST', '/api/entries', { author: 'Tori', text: 'Primera nota' });
  assert.equal(response.status, 201);
  response = await request(firstApp, 'POST', '/api/entries', { author: 'Rosario', text: 'Segunda nota' });
  assert.equal(response.status, 201);

  const restartedApp = createApp({ storePath });
  response = await request(restartedApp, 'GET', '/api/entries');
  assert.equal(response.status, 200);
  const entries = await response.json();
  assert.deepEqual(entries.map((entry) => entry.text), ['Segunda nota', 'Primera nota']);
  assert.deepEqual(entries.map((entry) => entry.author), ['Rosario', 'Tori']);
  assert.equal(entries[0].createdAt, '2026-08-24T10:01:00.000Z');
});

test('rejects blank text and author', async () => {
  const app = createApp({ storePath: makeStorePath() });
  const response = await request(app, 'POST', '/api/entries', { author: ' ', text: '' });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /autor y texto/i);
});

test('serves the mobile-ready main interface with the TORO identity', async () => {
  const app = createApp({ storePath: makeStorePath() });
  const response = await request(app, 'GET', '/');
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /viewport/);
  assert.match(html, /BITÁCORA TORO/);
  assert.match(html, /Registro compartido/);
});

test('keeps the author after a successful publication and provides mobile touch sizing', () => {
  const client = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
  const styles = fs.readFileSync(path.join(__dirname, '..', 'public', 'styles.css'), 'utf8');
  assert.match(client, /textInput\.value = ''/);
  assert.doesNotMatch(client, /form\.reset\(\)/);
  assert.match(styles, /min-height:44px/);
  assert.match(styles, /@media \(max-width:480px\)/);
});
