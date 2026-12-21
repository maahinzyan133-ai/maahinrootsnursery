import { createApp } from './app.js';
import { createDatabasePool, initializeDatabase } from './config/database.js';
import { config } from './config/env.js';
import { createSessionMiddleware, createSessionStore } from './config/session.js';

const pool = createDatabasePool(config.database);
let ready = false;
let sessionStore;
let sessionMiddleware;
const app = createApp({
  pool,
  getReady: () => ready,
  getSessionMiddleware: () => sessionMiddleware,
});
const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`Maahin Roots Nursery app listening on port ${config.port}`);
});

let stopping = false;
let retryDelay = 1000;

async function initializeWithRetry() {
  while (!stopping && !ready) {
    try {
      await initializeDatabase(pool);
      const nextSessionStore = createSessionStore(pool);
      try {
        await nextSessionStore.onReady();
      } catch (error) {
        await nextSessionStore.close();
        throw error;
      }
      sessionStore = nextSessionStore;
      sessionMiddleware = createSessionMiddleware(sessionStore, config);
      ready = true;
      console.log('Database and session store are ready.');
    } catch (error) {
      console.error(`Database initialization failed; retrying in ${Math.round(retryDelay / 1000)}s:`, error);
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
      retryDelay = Math.min(retryDelay * 2, 60000);
    }
  }
}

function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  console.log(`${signal} received; shutting down.`);
  server.close(async (error) => {
    if (error) {
      console.error('HTTP server shutdown failed:', error);
      process.exitCode = 1;
    }
    try {
      if (sessionStore) await sessionStore.close();
    } catch (poolError) {
      console.error('Session store shutdown failed:', poolError);
      process.exitCode = 1;
    }
    try {
      await pool.end();
    } catch (poolError) {
      console.error('Database pool shutdown failed:', poolError);
      process.exitCode = 1;
    }
  });
}

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));
initializeWithRetry();
