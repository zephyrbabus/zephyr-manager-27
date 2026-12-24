import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

export const DISCORD_VERIFICATION_TOKEN = 'dh=6f6f321353e080d42f2ee5b190587259ae50016b';
export const GOOGLE_SITE_VERIFICATION_CONTENT = 'google-site-verification: google91d3566cbe8b11dc.html';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, 'dist');

export function stripHmrConnectFromViteClient(code: string): string {
  const marker = 'const transport = normalizeModuleRunnerTransport(';
  const endMarker = 'let willUnload = false;';
  const start = code.indexOf(marker);
  const end = start >= 0 ? code.indexOf(endMarker, start) : -1;
  if (start >= 0 && end > start) {
    return (
      code.slice(0, start) +
      'const transport = { async connect() {}, async disconnect() {}, async send() {} };' +
      code.slice(end)
    );
  }
  return code;
}

function sanitizeFeedbackText(raw: unknown, maxLen: number): string {
  return String(raw ?? '')
    .replace(/<[^>]*>?/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function resolveRequestOrigin(req: Request): string {
  const rawProto = String(req.get('x-forwarded-proto') || req.protocol || 'https')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = rawProto === 'http' ? 'http' : 'https';
  const rawHost = String(req.get('x-forwarded-host') || req.get('host') || 'localhost:3000')
    .split(',')[0]
    .trim()
    .replace(/[^a-zA-Z0-9.:-]/g, '');
  const host = rawHost || 'localhost:3000';
  return `${proto}://${host}`;
}

export function createDiscordRouterApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  // Discord domain verification endpoint — must be matched before Vite/static/SPA fallback
  app.get('/.well-known/discord', (_req: Request, res: Response) => {
    res
      .status(200)
      .set('Content-Type', 'text/plain; charset=utf-8')
      .set('Cache-Control', 'no-cache')
      .send(DISCORD_VERIFICATION_TOKEN);
  });

  // Google Search Console HTML file verification endpoint
  app.get('/google91d3566cbe8b11dc.html', (_req: Request, res: Response) => {
    res
      .status(200)
      .set('Content-Type', 'text/html; charset=utf-8')
      .set('Cache-Control', 'no-cache')
      .send(GOOGLE_SITE_VERIFICATION_CONTENT);
  });

  // Search crawler discovery endpoints (reduces reliance on manual URL indexing quota)
  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    res
      .status(200)
      .set('Content-Type', 'text/plain; charset=utf-8')
      .set('Cache-Control', 'public, max-age=3600')
      .send(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const today = new Date().toISOString().slice(0, 10);
    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      `  <url>\n` +
      `    <loc>${origin}/</loc>\n` +
      `    <lastmod>${today}</lastmod>\n` +
      `    <changefreq>weekly</changefreq>\n` +
      `    <priority>1.0</priority>\n` +
      `  </url>\n` +
      `</urlset>\n`;
    res
      .status(200)
      .set('Content-Type', 'application/xml; charset=utf-8')
      .set('Cache-Control', 'public, max-age=3600')
      .send(xml);
  });

  // In-game feedback & bug report endpoint (sanitized plain text only)
  app.post('/api/feedback', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawCat = String(body.category ?? '').toUpperCase();
    const category = rawCat === 'BUG' ? 'BUG' : rawCat === 'BALANCE' ? 'BALANCE' : 'SUGGESTION';
    const message = sanitizeFeedbackText(body.message, 600);
    const contact = sanitizeFeedbackText(body.contact ?? '', 80);

    if (message.length < 5) {
      res.status(400).json({ ok: false, error: 'Mesaj en az 5 karakter olmalıdır.' });
      return;
    }

    const entry = {
      id: `fb_${Date.now()}`,
      category,
      message,
      contact,
      createdAt: new Date().toISOString(),
    };

    try {
      const dataDir = path.resolve(__dirname, '.data');
      const feedbackFile = path.join(dataDir, 'feedback.json');
      fs.mkdirSync(dataDir, { recursive: true });
      let existing: unknown[] = [];
      if (fs.existsSync(feedbackFile)) {
        const parsed = JSON.parse(fs.readFileSync(feedbackFile, 'utf8'));
        if (Array.isArray(parsed)) existing = parsed;
      }
      const next = [entry, ...existing].slice(0, 200);
      fs.writeFileSync(feedbackFile, JSON.stringify(next, null, 2), 'utf8');
    } catch {
      // Non-fatal in read-only environments; still acknowledge receipt cleanly
    }

    res.status(201).json({ ok: true, id: entry.id });
  });

  return app;
}

async function startServer(): Promise<void> {
  const app = createDiscordRouterApp();
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT) || 3000;

  const isDev =
    process.env.NODE_ENV === 'development' ||
    process.argv.includes('--dev') ||
    process.env.npm_lifecycle_event === 'dev' ||
    (!fs.existsSync(path.join(distDir, 'index.html')) && process.env.NODE_ENV !== 'production');

  if (isDev) {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: hmrDisabled
        ? { middlewareMode: true, hmr: false, ws: false }
        : { middlewareMode: true, hmr: { server: httpServer } },
      appType: 'spa',
    });

    if (hmrDisabled) {
      app.get('/@vite/client', async (_req: Request, res: Response, next: NextFunction) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed) {
            next();
            return;
          }
          res
            .status(200)
            .set('Content-Type', 'application/javascript; charset=utf-8')
            .send(stripHmrConnectFromViteClient(transformed.code));
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distDir, {
        dotfiles: 'allow',
        index: 'index.html',
      })
    );

    // SPA fallback for client-side routes without intercepting .well-known paths
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      if (req.path.startsWith('/.well-known/')) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isEntrypoint) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
