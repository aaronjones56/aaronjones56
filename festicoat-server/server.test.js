import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Faux serveur Expo Push : accepte tout, sauf un jeton déclaré "DeviceNotRegistered".
const received = [];
const fake = createServer((req, res) => {
  let b = ''; req.on('data', (c) => (b += c));
  req.on('end', () => {
    const msgs = JSON.parse(b); received.push(...msgs);
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ data: msgs.map((m) => (m.to.includes('DEAD') ? { status: 'error', details: { error: 'DeviceNotRegistered' } } : { status: 'ok', id: 'x' })) }));
  });
});
await new Promise((r) => fake.listen(0, r));
process.env.EXPO_PUSH_URL = `http://127.0.0.1:${fake.address().port}/`;
process.env.ADMIN_PASSWORD = 'secret';
process.env.DATA_FILE = join(tmpdir(), `festicoat-test-${Date.now()}.json`);
const { server } = await import('./server.js');
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
const post = (p, o, h = {}) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: JSON.stringify(o) });

test('rejette un jeton invalide', async () => assert.equal((await post('/api/devices', { token: 'nimporte' })).status, 400));
test('inscrit des appareils (sans doublon)', async () => {
  for (const t of ['ExponentPushToken[AAA]', 'ExponentPushToken[AAA]', 'ExponentPushToken[DEAD]']) assert.equal((await post('/api/devices', { token: t, platform: 'ios' })).status, 200);
  const s = await (await fetch(base + '/api/admin/stats', { headers: { 'x-admin-password': 'secret' } })).json();
  assert.equal(s.devices, 2);
});
test('envoi protégé par mot de passe', async () => {
  assert.equal((await post('/api/admin/send', { title: 'a', text: 'b' })).status, 401);
  assert.equal((await post('/api/admin/send', { title: 'a', text: 'b' }, { 'x-admin-password': 'faux' })).status, 401);
});
test('envoie, historise et purge les jetons morts', async () => {
  const r = await post('/api/admin/send', { title: 'Portes ouvertes', text: 'Olé !' }, { 'x-admin-password': 'secret' });
  const j = await r.json();
  assert.deepEqual(j.result, { sent: 1, failed: 1, removed: 1 });
  assert.equal(received.length, 2);
  assert.equal(received[0].title, 'Portes ouvertes');
  const news = await (await fetch(base + '/api/news')).json();
  assert.equal(news[0].title, 'Portes ouvertes');
  const s = await (await fetch(base + '/api/admin/stats', { headers: { 'x-admin-password': 'secret' } })).json();
  assert.equal(s.devices, 1);
});
test.after(() => { server.close(); fake.close(); });
