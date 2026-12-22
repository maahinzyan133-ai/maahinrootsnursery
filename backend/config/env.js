import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const requiredVariables = [
  'SESSION_SECRET',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD_HASH',
];

export function loadConfig(env = process.env) {
  const missingVariables = requiredVariables.filter((name) => {
    return !env[name];
  });
  const databaseUrl = env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    missingVariables.push(...['DB_HOST', 'DB_NAME', 'DB_USER'].filter((name) => !env[name]));
    if (env.NODE_ENV === 'production' ? !env.DB_PASSWORD : env.DB_PASSWORD === undefined) {
      missingVariables.push('DB_PASSWORD');
    }
  } else {
    let parsedDatabaseUrl;
    try {
      parsedDatabaseUrl = new URL(databaseUrl);
    } catch {
      throw new Error('DATABASE_URL must be a valid mysql:// connection string.');
    }
    if (
      parsedDatabaseUrl.protocol !== 'mysql:'
      || !parsedDatabaseUrl.hostname
      || !parsedDatabaseUrl.username
      || parsedDatabaseUrl.pathname.length < 2
    ) {
      throw new Error('DATABASE_URL must include a mysql:// host, username, and database.');
    }
  }

  if (missingVariables.length) {
    throw new Error(`Missing required backend environment variables: ${missingVariables.join(', ')}`);
  }
  if (env.SESSION_SECRET.length < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 characters.');
  }

  const port = Number(env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port.');
  }

  let database;
  if (databaseUrl) {
    database = Object.freeze({ url: databaseUrl });
  } else {
    const databasePort = Number(env.DB_PORT || 3306);
    if (!Number.isInteger(databasePort) || databasePort < 1 || databasePort > 65535) {
      throw new Error('DB_PORT must be a valid TCP port.');
    }
    database = Object.freeze({
      host: env.DB_HOST,
      port: databasePort,
      name: env.DB_NAME,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
    });
  }

  return Object.freeze({
    nodeEnv: env.NODE_ENV || 'development',
    port,
    sessionSecret: env.SESSION_SECRET,
    adminEmail: env.ADMIN_EMAIL,
    adminPasswordHash: env.ADMIN_PASSWORD_HASH,
    database,
  });
}

export const config = loadConfig();
