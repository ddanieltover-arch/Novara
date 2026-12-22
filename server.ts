import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createApiApp } from './apps/api/src/main.ts';
import { databaseService } from '@novara/database';
import path from 'path';

async function bootstrap() {
  const isProduction = process.env.NODE_ENV === 'production';
  // Always bind to port 3000 (nginx proxy runs on 8080 in this container)
  const port = 3000;

  // Initialize database connection if available
  try {
    await databaseService.connect();
    if (databaseService.connectionState) {
      console.log('[Novara Financial] Connected to PostgreSQL. Durable persistence active.');
      await databaseService.seedCurrencyCatalog();
    }
  } catch (err) {
    console.warn('[Novara Financial] Database connection deferred/unavailable. Using in-memory fallback:', err);
  }

  // Initialize the Novara API app with global prefix, error handling, and security middleware
  const { app, healthService } = createApiApp();

  // In development, hook into Vite's dev server middleware
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static frontend build in production
    app.use(express.static(path.resolve('dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`[Novara Financial] Platform server running at http://0.0.0.0:${port}`);
    console.log(`[Novara Financial] Health Check: http://localhost:${port}/api/v1/health`);
  });
}

bootstrap().catch((err) => {
  console.error('[Novara Financial] Startup error:', err);
  process.exit(1);
});
