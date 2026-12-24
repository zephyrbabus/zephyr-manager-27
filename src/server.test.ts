import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import {
  createDiscordRouterApp,
  DISCORD_VERIFICATION_TOKEN,
  GOOGLE_SITE_VERIFICATION_CONTENT,
  stripHmrConnectFromViteClient,
} from '../server';

test('GET /.well-known/discord returns exact Discord verification string as text/plain', async () => {
  const app = createDiscordRouterApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');

  try {
    const res = await fetch(`http://127.0.0.1:${addr.port}/.well-known/discord`);
    assert.equal(res.status, 200);
    const contentType = res.headers.get('content-type') || '';
    assert.ok(contentType.startsWith('text/plain'), `Expected text/plain, got ${contentType}`);
    const body = await res.text();
    assert.equal(body, DISCORD_VERIFICATION_TOKEN);
    assert.equal(body, 'dh=6f6f321353e080d42f2ee5b190587259ae50016b');
  } finally {
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});

test('public/.well-known/discord static verification file matches exact token', () => {
  const filePath = path.resolve(process.cwd(), 'public', '.well-known', 'discord');
  assert.equal(fs.existsSync(filePath), true);
  assert.equal(fs.readFileSync(filePath, 'utf8'), 'dh=6f6f321353e080d42f2ee5b190587259ae50016b');
});

test('Google Search Console verification file, route and index.html meta tag match', async () => {
  const staticPath = path.resolve(process.cwd(), 'public', 'google91d3566cbe8b11dc.html');
  assert.equal(fs.existsSync(staticPath), true);
  assert.equal(fs.readFileSync(staticPath, 'utf8').trim(), GOOGLE_SITE_VERIFICATION_CONTENT);

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.equal(indexHtml.includes('<meta name="google-site-verification" content="91d3566cbe8b11dc" />'), true);

  const app = createDiscordRouterApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');

  try {
    const res = await fetch(`http://127.0.0.1:${addr.port}/google91d3566cbe8b11dc.html`);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), 'google-site-verification: google91d3566cbe8b11dc.html');

    const robotsRes = await fetch(`http://127.0.0.1:${addr.port}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    const robotsText = await robotsRes.text();
    assert.equal(robotsText.includes('Allow: /'), true);
    assert.equal(robotsText.includes('/sitemap.xml'), true);

    const sitemapRes = await fetch(`http://127.0.0.1:${addr.port}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    assert.equal(sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'), true);
    assert.equal(sitemapXml.includes('<loc>'), true);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});

test('stripHmrConnectFromViteClient installs async no-op transport when HMR is disabled', () => {
  const sample =
    'const forwardConsole = {};const transport = normalizeModuleRunnerTransport((() => { new WebSocket("ws://x"); return {}; })());let willUnload = false;';
  const stripped = stripHmrConnectFromViteClient(sample);
  assert.equal(stripped.includes('new WebSocket'), false);
  assert.equal(stripped.includes('async connect()'), true);
  assert.equal(stripped.includes('async send()'), true);
  assert.equal(stripped.includes('let willUnload = false;'), true);
});

test('POST /api/feedback validates and sanitizes submissions', async () => {
  const app = createDiscordRouterApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');

  try {
    const badRes = await fetch(`http://127.0.0.1:${addr.port}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: 'BUG', message: '<p>x</p>' }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`http://127.0.0.1:${addr.port}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'SUGGESTION',
        message: '<b>Harika</b> kariyer akışı olmuş, paylaşım kartı çok iyi!',
        contact: 'menajer@example.com',
      }),
    });
    assert.equal(okRes.status, 201);
    const json = (await okRes.json()) as { ok: boolean; id?: string };
    assert.equal(json.ok, true);
    assert.ok(json.id?.startsWith('fb_'));
  } finally {
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});
