// Serveur Festi'Coat : enregistre les téléphones, envoie les notifications push (via Expo Push),
// garde l'historique des actus et sert une petite page d'admin. Aucune dépendance npm.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { timingSafeEqual, randomUUID } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? '';
const DATA_FILE = process.env.DATA_FILE ?? join(HERE, 'data', 'db.json');
const EXPO_PUSH_URL = process.env.EXPO_PUSH_URL ?? 'https://exp.host/--/api/v2/push/send';
const EXPO_ACCESS_TOKEN = process.env.EXPO_ACCESS_TOKEN; // optionnel (sécurité renforcée Expo)

if (!ADMIN_PASSWORD) { console.error('ADMIN_PASSWORD manquant'); process.exit(1); }

const load = () => (existsSync(DATA_FILE) ? JSON.parse(readFileSync(DATA_FILE, 'utf8')) : { devices: [], news: [] });
const db = load();
const save = () => { mkdirSync(dirname(DATA_FILE), { recursive: true }); writeFileSync(DATA_FILE, JSON.stringify(db)); };

const TOKEN_RE = /^Expo(nent)?PushToken\[[^\]]+\]$/;
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(obj)); };
const body = (req) => new Promise((ok, ko) => {
  let b = ''; req.on('data', (c) => { b += c; if (b.length > 1e5) { ko(new Error('too big')); req.destroy(); } });
  req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { ko(e); } });
});
const safeEq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
const isAdmin = (req) => safeEq(String(req.headers['x-admin-password'] ?? ''), ADMIN_PASSWORD);

/** Envoie par paquets de 100 et retire les jetons que Expo déclare invalides. */
export async function sendPush(title, text) {
  const tokens = db.devices.map((d) => d.token);
  const dead = new Set(); let sent = 0, failed = 0;
  for (let i = 0; i < tokens.length; i += 100) {
    const chunk = tokens.slice(i, i + 100);
    const res = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(EXPO_ACCESS_TOKEN ? { Authorization: `Bearer ${EXPO_ACCESS_TOKEN}` } : {}) },
      body: JSON.stringify(chunk.map((to) => ({ to, title, body: text, sound: 'default', channelId: 'default', priority: 'high' }))),
    });
    if (!res.ok) { failed += chunk.length; continue; }
    const { data = [] } = await res.json();
    data.forEach((t, k) => {
      if (t.status === 'ok') sent++;
      else { failed++; if (t.details?.error === 'DeviceNotRegistered') dead.add(chunk[k]); }
    });
  }
  if (dead.size) { db.devices = db.devices.filter((d) => !dead.has(d.token)); save(); }
  return { sent, failed, removed: dead.size };
}

export const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,DELETE' }); return res.end(); }

    if (req.method === 'GET' && url.pathname === '/health') return json(res, 200, { ok: true });

    if (req.method === 'POST' && url.pathname === '/api/devices') {
      const { token, platform } = await body(req);
      if (typeof token !== 'string' || !TOKEN_RE.test(token)) return json(res, 400, { error: 'jeton invalide' });
      if (!db.devices.some((d) => d.token === token)) { db.devices.push({ token, platform: String(platform ?? '').slice(0, 10), at: new Date().toISOString() }); save(); }
      return json(res, 200, { ok: true });
    }

    if (req.method === 'GET' && url.pathname === '/api/news') return json(res, 200, db.news.slice(0, 100));

    if (url.pathname === '/admin' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(readFileSync(join(HERE, 'admin.html')));
    }
    if (url.pathname.startsWith('/api/admin/')) {
      if (!isAdmin(req)) return json(res, 401, { error: 'mot de passe incorrect' });
      if (req.method === 'GET' && url.pathname === '/api/admin/stats') return json(res, 200, { devices: db.devices.length, news: db.news.length });
      if (req.method === 'POST' && url.pathname === '/api/admin/send') {
        const { title, text } = await body(req);
        if (!title?.trim() || !text?.trim()) return json(res, 400, { error: 'titre et message requis' });
        const item = { id: randomUUID(), title: title.trim().slice(0, 80), body: text.trim().slice(0, 500), sentAt: new Date().toISOString() };
        db.news.unshift(item); save();
        return json(res, 200, { item, result: await sendPush(item.title, item.body) });
      }
      const m = url.pathname.match(/^\/api\/admin\/news\/([\w-]+)$/);
      if (req.method === 'DELETE' && m) { db.news = db.news.filter((n) => n.id !== m[1]); save(); return json(res, 200, { ok: true }); }
    }
    json(res, 404, { error: 'introuvable' });
  } catch (e) { json(res, 400, { error: 'requête invalide' }); }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(PORT, () => console.log(`Festi'Coat server :${PORT}`));
